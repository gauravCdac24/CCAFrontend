import API from '../../api/ApplicationAPI';

const ADMIN_SERVICE = '/admin-service';
const multipart = { headers: { 'content-type': 'multipart/form-data' } };

/** Admin: every banner and gallery photo, active or not. */
const getAll = () => API.get(`${ADMIN_SERVICE}/get-all-homepage-media`);
const add = (formData) => API.post(`${ADMIN_SERVICE}/add-homepage-media`, formData, multipart);
const update = (formData) => API.post(`${ADMIN_SERVICE}/update-homepage-media`, formData, multipart);
const changeStatus = (mediaId, status) => {
    const body = new FormData();
    body.append('mediaId', mediaId);
    body.append('status', status);
    return API.post(`${ADMIN_SERVICE}/change-homepage-media-status`, body, multipart);
};
const remove = (mediaId) => {
    const body = new FormData();
    body.append('mediaId', mediaId);
    return API.post(`${ADMIN_SERVICE}/delete-homepage-media`, body, multipart);
};

/** Public: active items of one type (BANNER or GALLERY), in display order. */
const getPublic = (type) => API.get(`${ADMIN_SERVICE}/public/homepage-media`, { params: { type }, publicRequest: true });

/** Address of an item's image, for <img src>. */
export const homepageImageUrl = (fileName) => `/api${ADMIN_SERVICE}/public/homepage-media/image/${encodeURIComponent(fileName)}`;

export default { getAll, add, update, changeStatus, remove, getPublic };
