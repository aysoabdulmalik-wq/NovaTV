# -*- coding: utf-8 -*-
"""NovaTV - local desktop app backend. Stdlib only, no third-party packages."""
import ctypes
import json
import os
import re
import subprocess
import threading
import time
import urllib.parse
import uuid
import urllib.request
from ctypes import wintypes
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

UA = 'Mozilla/5.0'
ROOT = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(ROOT, 'web')
DATA = os.path.join(ROOT, 'data')
CACHE = os.path.join(DATA, 'cache')
HLS_DIR = os.path.join(DATA, 'hls')
DOWNLOAD_DIR = os.path.join(DATA, 'downloads')
APPDATA = os.environ.get('APPDATA') or os.path.expanduser('~')
CONFIG_DIR = os.path.join(APPDATA, 'NovaTV')
CONFIG_PATH = os.path.join(CONFIG_DIR, 'config.json')
EMPTY_CONFIG = {'base': '', 'username': '', 'password': ''}
PORT = 8731

for folder in (DATA, CACHE, HLS_DIR, DOWNLOAD_DIR, CONFIG_DIR):
    os.makedirs(folder, exist_ok=True)

_cache_lock = threading.Lock()
_network_lock = threading.Lock()
_transcode_lock = threading.RLock()
_transcodes = {}
_download_lock = threading.RLock()
_download_cancel = {}
_download_procs = {}
_download_executor = ThreadPoolExecutor(max_workers=2, thread_name_prefix='nova-dl')


class ConfigError(Exception):
    """Raised when the user has not entered their own provider account yet."""


def api(action, **kwargs):
    base, username, password = require_config()
    params = {'username': username, 'password': password, 'action': action}
    params.update(kwargs)
    url = base + '/player_api.php?' + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(request, timeout=90) as response:
        return json.loads(response.read().decode('utf-8', 'replace'))


def cached(name, action, ttl=24 * 3600, **kwargs):
    path = os.path.join(CACHE, name + '.json')
    try:
        if time.time() - os.path.getmtime(path) < ttl:
            with open(path, 'r', encoding='utf-8') as handle:
                return json.load(handle)
    except Exception:
        pass
    with _network_lock:
        try:
            if time.time() - os.path.getmtime(path) < ttl:
                with open(path, 'r', encoding='utf-8') as handle:
                    return json.load(handle)
        except Exception:
            pass
        result = api(action, **kwargs)
        temp = path + '.tmp'
        with open(temp, 'w', encoding='utf-8') as handle:
            json.dump(result, handle, ensure_ascii=False)
        os.replace(temp, path)
        return result


def json_file(name, default):
    path = os.path.join(DATA, name)
    try:
        with open(path, 'r', encoding='utf-8') as handle:
            return json.load(handle)
    except Exception:
        return default


def save_json(name, value):
    path = os.path.join(DATA, name)
    temp = path + '.tmp'
    with open(temp, 'w', encoding='utf-8') as handle:
        json.dump(value, handle, ensure_ascii=False)
    os.replace(temp, path)


def load_config():
    """Provider account is stored per Windows user, never inside the app folder."""
    try:
        with open(CONFIG_PATH, 'r', encoding='utf-8') as handle:
            value = json.load(handle)
    except Exception:
        value = {}
    config = {key: str(value.get(key) or '') for key in EMPTY_CONFIG}
    if value != config:
        save_config(config)
    return config


def save_config(value):
    config = {key: str(value.get(key) or '').strip() for key in EMPTY_CONFIG}
    config['base'] = config['base'].rstrip('/')
    os.makedirs(CONFIG_DIR, exist_ok=True)
    temp = CONFIG_PATH + '.tmp'
    with open(temp, 'w', encoding='utf-8') as handle:
        json.dump(config, handle, ensure_ascii=False)
    os.replace(temp, CONFIG_PATH)
    return config


def credentials():
    config = load_config()
    return config['base'], config['username'], config['password']


def is_configured():
    base, username, password = credentials()
    return bool(base and username and password)


def require_config():
    if not is_configured():
        raise ConfigError('أدخل رابط المزوّد واسم المستخدم وكلمة المرور من الإعدادات أولاً')
    return credentials()


def clear_provider_cache():
    for name in os.listdir(CACHE):
        if name.endswith('.json'):
            try:
                os.remove(os.path.join(CACHE, name))
            except OSError:
                pass
    try:
        os.remove(os.path.join(DATA, 'calendar.json'))
    except OSError:
        pass


def catalog():
    series = cached('series', 'get_series')
    movies = cached('movies', 'get_vod_streams')
    live = cached('live', 'get_live_streams')
    return {
        'series': series or [],
        'movies': movies or [],
        'live': live or [],
        'series_categories': cached('series_categories', 'get_series_categories') or [],
        'movie_categories': cached('movie_categories', 'get_vod_categories') or [],
        'live_categories': cached('live_categories', 'get_live_categories') or [],
    }


def series_info(sid):
    result = cached('series_' + str(sid), 'get_series_info', ttl=12 * 3600,
                    series_id=str(sid)) or {}
    # Some providers nest the metadata under "info"; flatten it for the UI.
    details = result.get('info') if isinstance(result.get('info'), dict) else {}
    merged = dict(details)
    merged['episodes'] = result.get('episodes') or {}
    merged['seasons'] = result.get('seasons') or []
    return merged


def series_info_parallel(sid):
    """Same result as series_info(), but safe to call from a worker pool."""
    path = os.path.join(CACHE, 'series_' + str(sid) + '.json')
    try:
        if time.time() - os.path.getmtime(path) < 12 * 3600:
            with open(path, 'r', encoding='utf-8') as handle:
                result = json.load(handle)
                details = result.get('info') if isinstance(result.get('info'), dict) else {}
                merged = dict(details)
                merged['episodes'] = result.get('episodes') or {}
                merged['seasons'] = result.get('seasons') or []
                return merged
    except (OSError, ValueError):
        pass
    result = api('get_series_info', series_id=str(sid)) or {}
    temp = path + '.tmp'
    with open(temp, 'w', encoding='utf-8') as handle:
        json.dump(result, handle, ensure_ascii=False)
    os.replace(temp, path)
    details = result.get('info') if isinstance(result.get('info'), dict) else {}
    merged = dict(details)
    merged['episodes'] = result.get('episodes') or {}
    merged['seasons'] = result.get('seasons') or []
    return merged


def movie_info(mid):
    result = cached('movie_' + str(mid), 'get_vod_info', ttl=12 * 3600,
                    vod_id=str(mid)) or {}
    details = result.get('info') if isinstance(result.get('info'), dict) else {}
    merged = dict(details)
    merged['movie_data'] = result.get('movie_data') or {}
    return merged


def _date_of(value):
    """Return YYYY-MM-DD from an Xtream epoch string or an ISO date."""
    raw = str(value or '').strip()
    if not raw:
        return ''
    if raw.isdigit():
        stamp = int(raw)
        if stamp > 10 ** 11:
            stamp //= 1000
        try:
            return datetime.fromtimestamp(stamp, timezone.utc).date().isoformat()
        except (ValueError, OSError, OverflowError):
            return ''
    try:
        return datetime.strptime(raw[:10], '%Y-%m-%d').date().isoformat()
    except ValueError:
        return ''


def calendar_events():
    """Build a small, cached schedule from provider metadata.

    The provider has no EPG. Episode ``added`` values are used as "added to
    provider" dates and are labelled as such in the UI.
    """
    path = os.path.join(DATA, 'calendar.json')
    try:
        if time.time() - os.path.getmtime(path) < 6 * 3600:
            with open(path, 'r', encoding='utf-8') as handle:
                return json.load(handle)
    except (OSError, ValueError):
        pass

    cat = catalog()
    series_by_id = {str(s.get('series_id')): s for s in cat['series']}
    priority = []
    for fav in json_file('favourites.json', {}).values():
        if str(fav.get('kind')) == 'series' and fav.get('id'):
            priority.append(str(fav['id']))
    for rec in json_file('progress.json', {}).values():
        if rec.get('sid'):
            priority.append(str(rec['sid']))
    recent = sorted(cat['series'],
                    key=lambda s: int(s.get('last_modified') or 0), reverse=True)
    selected = []
    for sid in priority + [str(s.get('series_id')) for s in recent[:80]]:
        if sid in series_by_id and sid not in selected:
            selected.append(sid)
    if not selected and cat['series']:
        selected = [str(cat['series'][0]['series_id'])]

    now = datetime.now(timezone.utc).date().isoformat()
    events = {}

    def collect(sid):
        found = []
        item = series_by_id.get(sid) or {}
        try:
            info = series_info_parallel(sid)
        except Exception:
            info = {}
        release = _date_of(item.get('releaseDate'))
        if release:
            found.append({
                'date': release, 'kind': 'series', 'id': sid,
                'title': item.get('name') or '', 'subtitle': 'releaseDate',
                'cover': item.get('cover') or '',
            })
        for season, eps in (info.get('episodes') or {}).items():
            if not isinstance(eps, list):
                continue
            for ep in eps[:20]:
                day = _date_of(ep.get('added'))
                if not day:
                    continue
                num = ep.get('episode_num') or '?'
                found.append({
                    'date': day, 'kind': 'series', 'id': sid,
                    'title': item.get('name') or '',
                    'subtitle': 'S%02d E%02d' % (int(season or 0), int(num or 0)),
                    'cover': item.get('cover') or '',
                })
        return found

    with ThreadPoolExecutor(max_workers=12) as pool:
        futures = [pool.submit(collect, sid) for sid in selected]
        for future in as_completed(futures):
            try:
                for event in future.result():
                    events[(event['date'], event['kind'], event['id'], event['subtitle'])] = event
            except Exception:
                pass

    movies = sorted(cat['movies'],
                    key=lambda m: int(m.get('added') or 0), reverse=True)[:160]
    for movie in movies:
        mid = str(movie.get('stream_id') or '')
        day = _date_of(movie.get('releaseDate')) or _date_of(movie.get('added'))
        if not day:
            continue
        subtitle = 'releaseDate' if _date_of(movie.get('releaseDate')) else 'added'
        events[(day, 'movie', mid, subtitle)] = {
            'date': day, 'kind': 'movie', 'id': mid,
            'title': movie.get('name') or '', 'subtitle': subtitle,
            'cover': movie.get('cover') or '',
        }

    result = {
        'generated': now,
        'events': sorted(events.values(), key=lambda e: (e['date'], e['title']), reverse=True),
    }
    save_json('calendar.json', result)
    return result


def ffmpeg_exe():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return 'ffmpeg'


def vlc_exe():
    candidates = [
        os.environ.get('VLC_PATH'),
        r'C:\Program Files\VideoLAN\VLC\vlc.exe',
        r'C:\Program Files (x86)\VideoLAN\VLC\vlc.exe',
        os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Programs', 'VideoLAN', 'VLC', 'vlc.exe'),
    ]
    for candidate in candidates:
        if candidate and os.path.exists(candidate):
            return candidate
    return 'vlc'


def start_transcode(path, start=0):
    """Remux a provider MKV/AVI file into a local HLS playlist using ffmpeg."""
    path = provider_path(path)
    # A new playback always replaces any leftover remux from a previous episode.
    # Skip the slow orphan scan here; startup/config changes already do that.
    stop_all_transcodes(cleanup=False)
    token = uuid.uuid4().hex[:12]
    folder = os.path.join(HLS_DIR, token)
    os.makedirs(folder, exist_ok=True)
    playlist = os.path.join(folder, 'index.m3u8')
    command = [ffmpeg_exe(), '-hide_banner', '-loglevel', 'error', '-user_agent', UA,
               '-probesize', '32768', '-analyzeduration', '0']
    if start and start > 1:
        command += ['-ss', str(int(start))]
    command += [
        '-i', credentials()[0] + path, '-c', 'copy', '-f', 'hls', '-hls_time', '1',
        '-hls_list_size', '0', '-hls_segment_filename',
        os.path.join(folder, 'seg%d.ts'), playlist,
    ]
    try:
        process = subprocess.Popen(
            command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception as error:
        return {'error': str(error)}
    # Return immediately. The HLS endpoint waits for the first playable bytes,
    # so the UI can attach and start muted playback without a second click.
    with _transcode_lock:
        _transcodes[token] = {'proc': process, 'folder': folder, 'path': path,
                              'ts': time.time()}
        while len(_transcodes) > 4:
            oldest = min(_transcodes, key=lambda k: _transcodes[k]['ts'])
            stop_transcode(oldest)
    return {'ok': True, 'token': token, 'url': '/api/hls/%s/index.m3u8' % token}


def stop_transcode(token):
    with _transcode_lock:
        entry = _transcodes.pop(token, None)
    if not entry:
        return
    proc = entry['proc']
    if proc.poll() is None:
        try:
            proc.terminate()
            proc.wait(timeout=3)
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass
    try:
        import shutil
        shutil.rmtree(entry['folder'], ignore_errors=True)
    except Exception:
        pass


def kill_orphan_transcodes():
    """Stop only ffmpeg processes whose command line uses our private HLS folder."""
    if os.name != 'nt':
        return 0
    marker = HLS_DIR.replace("'", "''")
    ps = ("$m = '%s'; Get-CimInstance Win32_Process | Where-Object { "
          "$_.Name -like '*ffmpeg*' -and $_.CommandLine -like ('*'+$m+'*') } | "
          "ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"
          % marker)
    try:
        subprocess.run(['powershell.exe', '-NoProfile', '-Command', ps],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=8)
    except Exception:
        pass
    return 1


def stop_all_transcodes(cleanup=True):
    with _transcode_lock:
        tokens = list(_transcodes)
    for token in tokens:
        stop_transcode(token)
    return len(tokens) + (kill_orphan_transcodes() if cleanup else 0)


def episode_url(episode):
    ext = episode.get('container_extension') or 'mkv'
    base, username, password = credentials()
    return '%s/series/%s/%s/%s.%s|User-Agent=%s' % (
        base, username, password, episode.get('id'), ext, UA)


def movie_url(movie):
    ext = movie.get('container_extension') or 'mp4'
    base, username, password = credentials()
    return '%s/movie/%s/%s/%s.%s|User-Agent=%s' % (
        base, username, password, movie.get('stream_id'), ext, UA)


def live_url(channel):
    base, username, password = credentials()
    return '%s/live/%s/%s/%s.m3u8' % (
        base, username, password, channel.get('stream_id'))


def raw_url(url):
    return (url or '').split('|')[0]


def provider_path(path):
    """Accept privacy-safe /series/id.mkv keys and rebuild the provider URL."""
    path = raw_url(path)
    parts = path.strip('/').split('/')
    if len(parts) == 2 and parts[0] in ('series', 'movie', 'live'):
        _, username, password = require_config()
        return '/%s/%s/%s/%s' % (parts[0], username, password, parts[1])
    return path


# ---------- downloads (local files only, no admin rights) ----------
class DownloadCancelled(Exception):
    pass


def safe_filename(value):
    text = re.sub(r'[<>:"/\\|?*\x00-\x1f]', '', str(value or 'download'))
    return re.sub(r'\s+', ' ', text).strip(' .')[:110] or 'download'


def save_downloads(jobs=None):
    if jobs is None:
        with _download_lock:
            jobs = list(_downloads.values())
    clean = [{k: v for k, v in job.items() if not k.startswith('_')} for job in jobs]
    save_json('downloads.json', clean)


def load_downloads():
    jobs = json_file('downloads.json', [])
    if not isinstance(jobs, list):
        jobs = []
    changed = False
    for job in jobs:
        if job.get('status') in ('queued', 'downloading'):
            job['status'] = 'error'
            job['error'] = 'Interrupted by restart'
            changed = True
    if changed:
        save_downloads(jobs)
    return {job['id']: job for job in jobs if job.get('id')}


_downloads = load_downloads()


def public_download(job):
    return {k: v for k, v in job.items() if not k.startswith('_')}


def update_download(job_id, **changes):
    with _download_lock:
        job = _downloads.get(job_id)
        if not job:
            return
        job.update(changes)
        now = time.time()
        terminal = job.get('status') in ('done', 'error', 'cancelled')
        if terminal or now - float(job.get('_saved') or 0) > 1.2:
            job['_saved'] = now
            save_downloads()


def resolve_download(data):
    require_config()
    kind = data.get('kind')
    if kind == 'series':
        sid = str(data.get('sid') or '')
        eid = str(data.get('eid') or '')
        info = series_info(sid)
        episodes = []
        for eps in (info.get('episodes') or {}).values():
            episodes.extend(eps)
        ep = next((x for x in episodes if str(x.get('id')) == eid), None)
        if not ep:
            raise ValueError('Episode not found in the provider library')
        season = ep.get('season') or 1
        number = ep.get('episode_num') or 0
        subtitle = 'S%02d E%02d' % (int(season), int(number))
        raw_title = str(ep.get('title') or '').strip()
        if raw_title and not re.match(r'^\s*(?:S)?\d{1,2}\s*[.\-_ ]\s*E?\d{1,3}\s*$', raw_title, re.I):
            subtitle += ' · ' + raw_title
        details = ep.get('info') if isinstance(ep.get('info'), dict) else {}
        try:
            duration = float(details.get('duration_secs') or details.get('duration') or 0)
        except (TypeError, ValueError):
            duration = 0
        return {
            'kind': 'series', 'sid': sid, 'eid': eid,
            'title': info.get('name') or 'Series', 'subtitle': subtitle,
            'url': raw_url(episode_url(ep)),
            'ext': ep.get('container_extension') or 'mkv',
            'duration': duration,
            'icon': details.get('movie_image') or info.get('cover') or '',
        }
    if kind == 'movie':
        mid = str(data.get('mid') or '')
        movie = next((m for m in catalog().get('movies', [])
                      if str(m.get('stream_id')) == mid), None)
        if not movie:
            raise ValueError('Movie not found in the provider library')
        try:
            info = movie_info(mid)
        except Exception:
            info = {}
        try:
            duration = float(info.get('duration_secs') or info.get('duration') or 0)
        except (TypeError, ValueError):
            duration = 0
        return {
            'kind': 'movie', 'mid': mid,
            'title': movie.get('name') or 'Movie', 'subtitle': t_movie_subtitle(movie, info),
            'url': raw_url(movie_url(movie)), 'ext': 'mp4',
            'duration': duration,
            'icon': movie.get('stream_icon') or info.get('cover') or '',
        }
    raise ValueError('Unsupported download type')


def t_movie_subtitle(movie, info):
    data = info.get('movie_data') if isinstance(info.get('movie_data'), dict) else {}
    raw = (info.get('releaseDate') or info.get('release_date')
           or data.get('releaseDate') or data.get('release_date')
           or movie.get('releaseDate') or movie.get('release_date') or '')
    return str(raw).split('-')[0]


def start_download(data):
    source = resolve_download(data)
    job_id = uuid.uuid4().hex[:12]
    label = source['title'] + (' - ' + source['subtitle'] if source.get('subtitle') else '')
    name = safe_filename(label)
    # Always save as MP4 so downloaded files play directly in the built-in player.
    final = os.path.join(DOWNLOAD_DIR, job_id + '-' + name + '.mp4')
    job = {
        'id': job_id, 'kind': source['kind'], 'title': source['title'],
        'subtitle': source['subtitle'], 'icon': source['icon'],
        'sid': source.get('sid', ''), 'eid': source.get('eid', ''),
        'mid': source.get('mid', ''),
        'status': 'queued', 'progress': 0, 'bytes': 0, 'total': 0, 'speed': 0,
        'file': final, 'filename': os.path.basename(final), 'error': '',
        'duration': source['duration'], 'added': time.time(), '_saved': 0,
    }
    with _download_lock:
        _downloads[job_id] = job
        save_downloads()
    _download_executor.submit(_run_download, job_id, source)
    return public_download(job)


def _run_download(job_id, source):
    event = threading.Event()
    with _download_lock:
        _download_cancel[job_id] = event
    part = source_file = None
    try:
        update_download(job_id, status='downloading', error='')
        with _download_lock:
            job = _downloads.get(job_id) or {}
        source_file = job.get('file')
        part = source_file + '.part'
        _download_ffmpeg(job_id, source['url'], part, source_file, event, source['duration'])
        if event.is_set():
            raise DownloadCancelled()
        update_download(job_id, status='done', progress=100, speed=0, error='')
    except DownloadCancelled:
        update_download(job_id, status='cancelled', speed=0)
    except Exception as error:
        update_download(job_id, status='error', speed=0, error=str(error))
    finally:
        if part and os.path.exists(part):
            try:
                os.remove(part)
            except OSError:
                pass
        with _download_lock:
            _download_cancel.pop(job_id, None)
            _download_procs.pop(job_id, None)
            save_downloads()


def _download_ffmpeg(job_id, url, part, final, event, duration):
    command = [ffmpeg_exe(), '-hide_banner', '-loglevel', 'error', '-user_agent', UA,
               '-i', url, '-c', 'copy', '-bsf:a', 'aac_adtstoasc', '-f', 'mp4',
               '-progress', 'pipe:1', '-nostats', '-y', part]
    process = subprocess.Popen(command, stdout=subprocess.PIPE,
                               stderr=subprocess.DEVNULL, text=True, bufsize=1)
    with _download_lock:
        _download_procs[job_id] = process
    progress = 0
    last_time = time.time()
    last_bytes = 0
    for line in process.stdout:
        if event.is_set():
            break
        line = line.strip()
        if (line.startswith('out_time_us=') or line.startswith('out_time_ms=')) and duration > 0:
            try:
                seconds = float(line.split('=', 1)[1]) / 1000000.0
                progress = min(99, int(100 * seconds / duration))
            except (TypeError, ValueError):
                pass
        try:
            size = os.path.getsize(part) if os.path.exists(part) else 0
        except OSError:
            size = 0
        now = time.time()
        if now - last_time >= 0.8:
            speed = (size - last_bytes) / (now - last_time)
            update_download(job_id, progress=progress, bytes=size,
                            speed=speed, status='downloading')
            last_time, last_bytes = now, size
    process.wait()
    if event.is_set():
        raise DownloadCancelled()
    if process.returncode != 0:
        raise RuntimeError('ffmpeg could not save this stream (code %s)' % process.returncode)
    try:
        size = os.path.getsize(part)
    except OSError:
        size = 0
    os.replace(part, final)
    update_download(job_id, bytes=size, total=size)


def cancel_download(job_id):
    event = _download_cancel.get(job_id)
    if event:
        event.set()
    process = _download_procs.get(job_id)
    if process and process.poll() is None:
        try:
            process.terminate()
            process.wait(timeout=3)
        except Exception:
            try:
                process.kill()
            except Exception:
                pass
    with _download_lock:
        job = _downloads.get(job_id)
        if job and job.get('status') not in ('done', 'error', 'cancelled'):
            job['status'] = 'cancelled'
            job['speed'] = 0
            save_downloads()
        part = (job or {}).get('file', '') + '.part'
    try:
        if os.path.exists(part):
            os.remove(part)
    except OSError:
        pass
    return {'ok': True}


def remove_download(job_id):
    cancel_download(job_id)
    with _download_lock:
        job = _downloads.pop(job_id, None)
        save_downloads()
    if job:
        for path in (job.get('file'), job.get('file', '') + '.part'):
            try:
                if path and os.path.exists(path):
                    os.remove(path)
            except OSError:
                pass
    return {'ok': True}


def list_downloads():
    with _download_lock:
        jobs = [public_download(job) for job in _downloads.values()]
    jobs.sort(key=lambda j: float(j.get('added') or 0), reverse=True)
    return jobs


def _window_title(user32, hwnd):
    length = user32.GetWindowTextLengthW(hwnd)
    if not length:
        return ''
    buf = ctypes.create_unicode_buffer(length + 1)
    user32.GetWindowTextW(hwnd, buf, length + 1)
    return buf.value


def _title_matches(title):
    low = (title or '').lower()
    return 'novatv' in low or 'نوفا' in low


def _find_app_window():
    """Find our own app window, preferring the foreground one by title."""
    if os.name != 'nt':
        return None
    user32 = ctypes.windll.user32
    foreground = user32.GetForegroundWindow()
    if foreground and user32.IsWindowVisible(foreground) \
            and _title_matches(_window_title(user32, foreground)):
        return foreground
    found = []

    def callback(hwnd, _):
        if not user32.IsWindowVisible(hwnd):
            return True
        if _title_matches(_window_title(user32, hwnd)):
            found.append(hwnd)
            return False
        return True

    proto = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
    user32.EnumWindows(proto(callback), 0)
    return found[0] if found else None


def window_action(action):
    """Drive only our own app window: custom titlebar without admin rights."""
    if os.name != 'nt':
        return {'ok': False, 'error': 'unsupported platform'}
    hwnd = _find_app_window()
    if not hwnd:
        return {'ok': False, 'error': 'app window not found'}
    user32 = ctypes.windll.user32
    GWL_STYLE = -16
    WS_CAPTION = 0x00C00000
    WS_THICKFRAME = 0x00040000
    WS_SYSMENU = 0x00080000
    SW_MINIMIZE, SW_MAXIMIZE, SW_RESTORE = 6, 3, 9
    SWP_NOSIZE, SWP_NOMOVE, SWP_NOZORDER, SWP_FRAMECHANGED = 0x1, 0x2, 0x4, 0x20

    try:
        if action == 'frameless':
            style = user32.GetWindowLongW(hwnd, GWL_STYLE)
            new_style = (style & ~WS_CAPTION) | WS_THICKFRAME | WS_SYSMENU
            if new_style != style:
                user32.SetWindowLongW(hwnd, GWL_STYLE, new_style)
                user32.SetWindowPos(
                    hwnd, 0, 0, 0, 0, 0,
                    SWP_NOSIZE | SWP_NOMOVE | SWP_NOZORDER | SWP_FRAMECHANGED)
            return {'ok': True, 'frameless': True}
        if action == 'minimize':
            user32.ShowWindow(hwnd, SW_MINIMIZE)
        elif action == 'togglemax':
            action = 'restore' if user32.IsZoomed(hwnd) else 'maximize'
            user32.ShowWindow(hwnd, SW_RESTORE if action == 'restore' else SW_MAXIMIZE)
        elif action == 'maximize':
            user32.ShowWindow(hwnd, SW_MAXIMIZE)
        elif action == 'restore':
            user32.ShowWindow(hwnd, SW_RESTORE)
        elif action == 'close':
            user32.PostMessageW(hwnd, 0x0010, 0, 0)  # WM_CLOSE
        elif action == 'drag':
            user32.ReleaseCapture()
            user32.SendMessageW(hwnd, 0x00A1, 0x0002, 0)  # WM_NCLBUTTONDOWN + HTCAPTION
        else:
            return {'ok': False, 'error': 'unknown action'}
        return {'ok': True, 'action': action}
    except Exception as error:
        return {'ok': False, 'error': str(error)}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB, **kwargs)

    def log_message(self, fmt, *args):
        pass

    def send_json(self, value, status=200):
        body = json.dumps(value, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def body_json(self):
        try:
            size = int(self.headers.get('Content-Length') or 0)
            return json.loads(self.rfile.read(size).decode('utf-8')) if size else {}
        except Exception:
            return {}

    def send_local_file(self, file_path, content_type='video/mp4'):
        """Serve a completed download with byte-range support for seeking."""
        size = os.path.getsize(file_path)
        start, end = 0, size - 1
        header = self.headers.get('Range') or ''
        match = re.match(r'bytes=(\d+)-(\d*)', header)
        status = 200
        if match:
            start = int(match.group(1))
            if match.group(2):
                end = min(int(match.group(2)), size - 1)
            if start >= size or end < start:
                self.send_response(416)
                self.send_header('Content-Range', 'bytes */%d' % size)
                self.end_headers()
                return
            status = 206
        length = max(0, end - start + 1)
        self.send_response(status)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(length))
        self.send_header('Accept-Ranges', 'bytes')
        if status == 206:
            self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, end, size))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        with open(file_path, 'rb') as handle:
            handle.seek(start)
            remaining = length
            while remaining > 0:
                chunk = handle.read(min(1024 * 1024, remaining))
                if not chunk:
                    break
                self.wfile.write(chunk)
                remaining -= len(chunk)

    def proxy(self, target):
        """Stream a provider URL with the required browser User-Agent."""
        target = provider_path(target)
        url = credentials()[0] + target
        headers = {'User-Agent': UA}
        range_header = self.headers.get('Range')
        if range_header:
            headers['Range'] = range_header
        try:
            request = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(request, timeout=40) as response:
                final_url = response.geturl()
                content_type = response.headers.get('Content-Type', 'video/mp4')
                body = response.read()
                status = 206 if range_header and response.status == 206 else 200
                is_playlist = target.lower().endswith('.m3u8') or 'mpegurl' in content_type
                if is_playlist:
                    lines = []
                    for raw in body.decode('utf-8', 'replace').splitlines():
                        line = raw.strip()
                        if line and not line.startswith('#'):
                            absolute = urllib.parse.urljoin(final_url, line)
                            line = '/api/segment?url=' + urllib.parse.quote(absolute, safe='')
                        lines.append(line)
                    body = ('\n'.join(lines) + '\n').encode('utf-8')
                    content_type = 'application/vnd.apple.mpegurl'
                self.send_response(status)
                self.send_header('Content-Type', content_type)
                self.send_header('Content-Length', str(len(body)))
                self.send_header('Accept-Ranges', 'bytes')
                if status == 206:
                    self.send_header('Content-Range', response.headers.get(
                        'Content-Range', 'bytes 0-%d/%d' % (len(body) - 1, len(body))))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                self.wfile.write(body)
        except Exception as error:
            self.send_json({'error': str(error)}, 502)

    def serve_hls_file(self, token, filename):
        with _transcode_lock:
            entry = _transcodes.get(token)
        if not entry or not filename or os.path.basename(filename) != filename:
            return self.send_json({'error': 'not found'}, 404)
        target = os.path.join(entry['folder'], filename)
        deadline = time.time() + 8
        while True:
            try:
                size = os.path.getsize(target)
            except OSError:
                size = 0
            if size > (40 if filename.endswith('.m3u8') else 0):
                break
            with _transcode_lock:
                current = _transcodes.get(token)
            if not current or (current['proc'].poll() is not None and not size):
                return self.send_json({'error': 'not ready'}, 404)
            if time.time() >= deadline:
                return self.send_json({'error': 'not ready'}, 504)
            time.sleep(0.1)
        try:
            with open(target, 'rb') as handle:
                body = handle.read()
        except OSError:
            return self.send_json({'error': 'not ready'}, 404)
        content_type = ('application/vnd.apple.mpegurl' if filename.endswith('.m3u8')
                        else 'video/mp2t')
        self.send_response(200)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        if path.startswith('/api/hls/'):
            parts = path[len('/api/hls/'):].split('/')
            if len(parts) == 2:
                return self.serve_hls_file(parts[0], parts[1])
            return self.send_json({'error': 'not found'}, 404)
        if path == '/api/transcode':
            target = (query.get('path') or [''])[0]
            if not target.startswith(('/series/', '/movie/')):
                return self.send_json({'error': 'invalid path'}, 400)
            try:
                start = float((query.get('start') or ['0'])[0])
            except ValueError:
                start = 0
            return self.send_json(start_transcode(target, start))
        if path == '/api/transcode-stop':
            stop_transcode((query.get('token') or [''])[0])
            return self.send_json({'ok': True})
        if path == '/api/transcode-stop-all':
            return self.send_json({'ok': True, 'stopped': stop_all_transcodes()})
        if path == '/api/window':
            return self.send_json(window_action((query.get('action') or [''])[0]))
        if path == '/api/health':
            return self.send_json({'ok': True, 'app': 'NovaTV', 'version': 2,
                                   'configured': is_configured()})
        if path == '/api/config':
            config = load_config()
            config['configured'] = is_configured()
            return self.send_json(config)
        if path == '/api/downloads':
            return self.send_json({'jobs': list_downloads(), 'configured': is_configured()})
        if path == '/api/download/file':
            job_id = (query.get('id') or [''])[0]
            with _download_lock:
                job = _downloads.get(job_id)
            file_path = (job or {}).get('file') or ''
            if not job or job.get('status') != 'done' or not os.path.exists(file_path):
                return self.send_json({'error': 'file not found'}, 404)
            content_type = ('video/x-matroska' if file_path.lower().endswith('.mkv')
                            else 'video/mp4')
            try:
                return self.send_local_file(file_path, content_type)
            except Exception as error:
                return self.send_json({'error': str(error)}, 500)
        if path == '/api/catalog':
            try:
                return self.send_json(catalog())
            except Exception as error:
                if isinstance(error, ConfigError):
                    return self.send_json({'error': str(error)}, 400)
                return self.send_json({'error': str(error)}, 500)
        if path == '/api/series':
            sid = (query.get('id') or [''])[0]
            try:
                return self.send_json(series_info(sid))
            except Exception as error:
                if isinstance(error, ConfigError):
                    return self.send_json({'error': str(error)}, 400)
                return self.send_json({'error': str(error)}, 500)
        if path == '/api/movie':
            mid = (query.get('id') or [''])[0]
            try:
                return self.send_json(movie_info(mid))
            except Exception as error:
                if isinstance(error, ConfigError):
                    return self.send_json({'error': str(error)}, 400)
                return self.send_json({'error': str(error)}, 500)
        if path == '/api/calendar':
            try:
                return self.send_json(calendar_events())
            except Exception as error:
                return self.send_json({'error': str(error)}, 500)
        if path == '/api/progress':
            return self.send_json(json_file('progress.json', {}))
        if path == '/api/favourites':
            return self.send_json(json_file('favourites.json', {}))
        if path == '/api/settings':
            settings = json_file('settings.json', {})
            settings.setdefault('lang', 'ar')
            settings.setdefault('player', 'builtin')
            return self.send_json(settings)
        if path == '/api/open-vlc':
            url = (query.get('url') or [''])[0]
            if not is_configured() or not url.startswith(credentials()[0] + '/'):
                return self.send_json({'error': 'invalid url'}, 400)
            args = [vlc_exe(), url, '--http-user-agent=' + UA, '--no-video-title-show']
            subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return self.send_json({'ok': True})
        if path == '/api/refresh':
            clear_provider_cache()
            try:
                return self.send_json({'ok': True, 'counts': {
                    key: len(value) for key, value in catalog().items()
                    if isinstance(value, list)}})
            except Exception as error:
                if isinstance(error, ConfigError):
                    return self.send_json({'error': str(error)}, 400)
                return self.send_json({'error': str(error)}, 500)
        if path == '/api/segment':
            target = (query.get('url') or [''])[0]
            if not target.startswith(('http://', 'https://')):
                return self.send_json({'error': 'invalid url'}, 400)
            try:
                request = urllib.request.Request(target, headers={'User-Agent': UA})
                with urllib.request.urlopen(request, timeout=30) as response:
                    body = response.read()
                    content_type = response.headers.get('Content-Type', 'video/mp2t')
                self.send_response(200)
                self.send_header('Content-Type', content_type)
                self.send_header('Content-Length', str(len(body)))
                self.send_header('Accept-Ranges', 'none')
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                self.wfile.write(body)
            except Exception as error:
                self.send_json({'error': str(error)}, 502)
            return
        if path == '/api/stream':
            target = (query.get('path') or [''])[0]
            if not target.startswith(('/series/', '/movie/', '/live/')):
                return self.send_json({'error': 'invalid path'}, 400)
            return self.proxy(target)
        if path == '/api/image':
            target = (query.get('url') or [''])[0]
            if not target.startswith(('http://', 'https://')):
                return self.send_json({'error': 'invalid url'}, 400)
            try:
                request = urllib.request.Request(target, headers={'User-Agent': UA})
                with urllib.request.urlopen(request, timeout=25) as response:
                    body = response.read()
                    content_type = response.headers.get('Content-Type', 'image/jpeg')
                self.send_response(200)
                self.send_header('Content-Type', content_type)
                self.send_header('Cache-Control', 'public, max-age=86400')
                self.send_header('Content-Length', str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            except Exception:
                self.send_error(404)
            return
        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)
        if path == '/api/config':
            data = self.body_json()
            base = str(data.get('base') or '').strip().rstrip('/')
            if not re.match(r'^https?://', base, re.I):
                return self.send_json({'error': ' رابط المزوّد يجب أن يبدأ بـ http:// أو https://'}, 400)
            config = save_config({'base': base,
                                  'username': data.get('username') or '',
                                  'password': data.get('password') or ''})
            clear_provider_cache()
            stop_all_transcodes()
            config['configured'] = is_configured()
            return self.send_json(config)
        if path == '/api/download/start':
            try:
                return self.send_json(start_download(self.body_json()))
            except Exception as error:
                if isinstance(error, ConfigError):
                    return self.send_json({'error': str(error)}, 400)
                return self.send_json({'error': str(error)}, 500)
        if path == '/api/download/cancel':
            return self.send_json(cancel_download(str(self.body_json().get('id') or '')))
        if path == '/api/download/remove':
            return self.send_json(remove_download(str(self.body_json().get('id') or '')))
        if path == '/api/transcode-stop':
            stop_transcode((query.get('token') or [''])[0])
            return self.send_json({'ok': True})
        if path == '/api/transcode-stop-all':
            return self.send_json({'ok': True, 'stopped': stop_all_transcodes()})
        if path == '/api/progress':
            data = self.body_json()
            with _cache_lock:
                current = json_file('progress.json', {})
                current.update(data)
                save_json('progress.json', current)
            return self.send_json({'ok': True, 'saved': len(data)})
        if path == '/api/progress-delete':
            key = str(self.body_json().get('key') or '')
            if key:
                with _cache_lock:
                    current = json_file('progress.json', {})
                    if key in current:
                        del current[key]
                        save_json('progress.json', current)
            return self.send_json({'ok': True})
        if path == '/api/progress-clear':
            save_json('progress.json', {})
            return self.send_json({'ok': True})
        if path == '/api/favourites':
            data = self.body_json()
            save_json('favourites.json', data)
            return self.send_json({'ok': True})
        if path == '/api/settings':
            data = self.body_json()
            current = json_file('settings.json', {})
            current.update(data)
            save_json('settings.json', current)
            return self.send_json(current)
        return self.send_json({'error': 'not found'}, 404)


if __name__ == '__main__':
    stop_all_transcodes()
    print('NovaTV running at http://127.0.0.1:%d' % PORT, flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
