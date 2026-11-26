// PATCH:composio — Postiz PostDetails → Composio tool args
import { PostDetails } from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';

export function stripHtml(text: string): string {
  return (text || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

export function mediaUrlsFromPosts(posts: PostDetails[]): string[] {
  const urls: string[] = [];
  for (const post of posts) {
    for (const media of post.media || []) {
      if (media?.path) {
        urls.push(media.path);
      }
    }
  }
  return urls;
}

export function primaryText(posts: PostDetails[]): string {
  return stripHtml(String(posts[0]?.message || ''));
}

export function facebookCreateArgs(posts: PostDetails[], pageId?: string) {
  const message = stripHtml(posts[0]?.message || '');
  const media = mediaUrlsFromPosts(posts);
  const images = media.filter((u) => !/\.(mp4|mov|webm)(\?|$)/i.test(u));
  const videos = media.filter((u) => /\.(mp4|mov|webm)(\?|$)/i.test(u));

  if (videos.length) {
    return {
      tool: 'FACEBOOK_CREATE_VIDEO_POST',
      args: {
        page_id: pageId,
        description: message,
        video_url: videos[0],
      },
    };
  }
  if (images.length > 1) {
    return {
      tool: 'FACEBOOK_CREATE_MULTI_PHOTO_POST',
      args: {
        page_id: pageId,
        message,
        urls: images,
      },
    };
  }
  if (images.length === 1) {
    return {
      tool: 'FACEBOOK_CREATE_PHOTO_POST',
      args: {
        page_id: pageId,
        caption: message,
        url: images[0],
      },
    };
  }
  return {
    tool: 'FACEBOOK_CREATE_POST',
    args: {
      page_id: pageId,
      message,
    },
  };
}

export function linkedinCreateArgs(posts: PostDetails[], authorUrn: string) {
  const commentary = stripHtml(posts[0]?.message || '');
  const images = mediaUrlsFromPosts(posts).filter(
    (u) => !/\.(mp4|mov|webm)(\?|$)/i.test(u)
  );
  return {
    tool: 'LINKEDIN_CREATE_LINKED_IN_POST',
    args: {
      author: authorUrn,
      commentary,
      ...(images.length ? { images } : {}),
      lifecycleState: 'PUBLISHED',
      visibility: 'PUBLIC',
    },
  };
}

export function instagramPublishArgs(posts: PostDetails[], igUserId?: string) {
  const caption = stripHtml(posts[0]?.message || '');
  const media = mediaUrlsFromPosts(posts);
  return {
    createTool: 'INSTAGRAM_POST_IG_USER_MEDIA',
    publishTool: 'INSTAGRAM_PUBLISH_IG_USER_MEDIA',
    createArgs: {
      ig_user_id: igUserId || 'me',
      image_url: media[0],
      caption,
      media_type: media[0] && /\.(mp4|mov|webm)(\?|$)/i.test(media[0])
        ? 'REELS'
        : 'IMAGE',
    },
  };
}

export function youtubeUploadArgs(posts: PostDetails[]) {
  const description = stripHtml(posts[0]?.message || '');
  const title =
    (posts[0] as any)?.settings?.title ||
    description.slice(0, 80) ||
    'Postiz upload';
  const media = mediaUrlsFromPosts(posts);
  return {
    tool: 'YOUTUBE_UPLOAD_VIDEO',
    args: {
      title,
      description,
      video_url: media[0],
      privacy_status: 'public',
    },
  };
}

export function xCreateArgs(posts: PostDetails[]) {
  const text = stripHtml(posts[0]?.message || '');
  const media = mediaUrlsFromPosts(posts);
  return {
    // Prefer write tool; fall back slug documented in README if toolkit differs
    tool: process.env.COMPOSIO_X_POST_TOOL || 'TWITTER_CREATION_OF_A_POST',
    args: {
      text,
      ...(media.length ? { media_urls: media } : {}),
    },
  };
}
