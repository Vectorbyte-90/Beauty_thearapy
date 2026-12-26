export function normalizeSyllabus(rawList) {
  if (!Array.isArray(rawList)) return [];

  return rawList.map((item, idx) => ({
    id: item.id ?? idx + 1,
    module: item.module || item.unit || item.section || 'General Module',
    title: item.title || item.topic || item.name || `Chapter ${idx + 1}`,
    pageNo: item.pageNo ?? item.page_no ?? item.page ?? idx + 1,
    imageUrl: (item.imageUrl ?? item.image_url ?? '').trim(),
    imageCaption: (item.imageCaption ?? item.image_caption ?? '').trim(),
    videoUrl: (item.videoUrl ?? item.video_url ?? '').trim(),
    videoTitle: (item.videoTitle ?? item.video_title ?? '').trim(),
  }));
}

export function groupSyllabusByModule(chapters) {
  const groups = [];
  const map = new Map();

  for (const chapter of chapters) {
    if (!map.has(chapter.module)) {
      const group = { module: chapter.module, chapters: [] };
      map.set(chapter.module, group);
      groups.push(group);
    }
    map.get(chapter.module).chapters.push(chapter);
  }

  return groups;
}

export function extractYouTubeId(rawUrl) {
  if (!rawUrl) return '';
  const url = rawUrl.trim();
  if (!url) return '';

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const embedMatch = parsed.pathname.match(/^\/embed\/([^/?#]+)/);
      if (embedMatch) return embedMatch[1];
      const videoId = parsed.searchParams.get('v');
      if (videoId) return videoId;
      const shortsMatch = parsed.pathname.match(/^\/shorts\/([^/?#]+)/);
      if (shortsMatch) return shortsMatch[1];
    }

    if (host === 'youtu.be') {
      const videoId = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (videoId) return videoId;
    }
  } catch {
    return '';
  }

  return '';
}

export function toYouTubeEmbedUrl(rawUrl) {
  if (!rawUrl) return '';
  const id = extractYouTubeId(rawUrl);
  if (id) {
    return `https://www.youtube.com/embed/${id}?rel=0`;
  }
  return rawUrl.trim();
}

export function toYouTubeWatchUrl(rawUrl) {
  if (!rawUrl) return '';
  const id = extractYouTubeId(rawUrl);
  if (id) {
    return `https://www.youtube.com/watch?v=${id}`;
  }
  return rawUrl.trim();
}

export function buildGoogleImagesUrl(title) {
  const query = `${title} beauty therapy cosmetology diagram`;
  return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`;
}

export function buildYouTubeSearchUrl(title) {
  const query = `${title} beauty therapy cosmetology tutorial`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}
