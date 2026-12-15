/** Link previews look best at 1200×630, the size Facebook, WhatsApp and X ask for. */
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/**
 * A Cloudinary image cropped to the link-preview size; any other URL is kept as it is.
 * Same rule as the API's share pages (Wasfa-backend/src/modules/seo/seo.service.ts).
 */
export const ogImage = (url: string) =>
    /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(url)
        ? url.replace("/image/upload/", `/image/upload/c_fill,w_${OG_WIDTH},h_${OG_HEIGHT},g_auto,f_jpg,q_auto/`)
        : url;
