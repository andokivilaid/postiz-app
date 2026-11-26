/**
 * Local smoke: Postiz PostDetails → Composio tool args.
 * Run: npx tsx libraries/nestjs-libraries/src/patches/composio/__smoke__/tool.map.smoke.ts
 */
import {
  facebookCreateArgs,
  linkedinCreateArgs,
  instagramPublishArgs,
  youtubeUploadArgs,
  xCreateArgs,
  primaryText,
} from '../tool.map';

const posts = [
  {
    id: 'p1',
    message: '<p>Hello <b>world</b></p>',
    media: [{ path: 'https://cdn.example.com/pic.jpg' }],
  },
] as any;

function assert(cond: boolean, msg: string) {
  if (!cond) {
    throw new Error(msg);
  }
}

assert(primaryText(posts) === 'Hello world', 'primaryText strips HTML');

const fb = facebookCreateArgs(posts, 'page123');
assert(fb.tool === 'FACEBOOK_CREATE_PHOTO_POST', `fb tool=${fb.tool}`);
assert((fb.args as any).page_id === 'page123', 'fb page_id');

const li = linkedinCreateArgs(posts, 'urn:li:person:abc');
assert(li.tool === 'LINKEDIN_CREATE_LINKED_IN_POST', `li tool=${li.tool}`);
assert(li.args.author === 'urn:li:person:abc', 'li author');

const ig = instagramPublishArgs(posts, 'ig1');
assert(ig.createTool.includes('INSTAGRAM'), 'ig create tool');
assert(ig.createArgs.caption === 'Hello world', 'ig caption');

const yt = youtubeUploadArgs([
  {
    id: 'p2',
    message: 'My upload',
    media: [{ path: 'https://cdn.example.com/v.mp4' }],
    settings: { title: 'Clip' },
  },
] as any);
assert(yt.tool === 'YOUTUBE_UPLOAD_VIDEO', `yt tool=${yt.tool}`);
assert(yt.args.title === 'Clip', 'yt title');

const x = xCreateArgs([{ id: 'p3', message: 'tweet', media: [] }] as any);
assert(typeof x.tool === 'string' && x.tool.length > 0, 'x tool');
assert(x.args.text === 'tweet', 'x text');

console.log('composio tool.map smoke OK');
