import API from '../../api/ApplicationAPI';
import { encrypt } from '../../components/global/util/EncryptDecrypt';

const PROFILE_IMAGE = '/auth-service/profile-image';

/** emailOtp / mobileOtp are needed only for the detail that changes. */
const updateProfile = (profile) => API.post('/auth-service/update-profile', profile);

/** Sends an OTP to the new email id and another to the new mobile number, for whichever is changing. */
const sendContactOtp = ({ emailId, mobile, currentPassword }) =>
    API.post('/auth-service/send-contact-change-otp', { emailId, mobile, currentPassword: encrypt(currentPassword) });

/** As a data: URL, because the Content-Security-Policy does not allow blob: images. */
export const toDataUrl = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
});

/** The logged-in user's picture as a data: URL, or null when there is none. */
const getImage = async () => {
    const response = await API.get(PROFILE_IMAGE, { responseType: 'blob' });
    return response.status === 200 && response.data.size > 0 ? toDataUrl(response.data) : null;
};

const saveImage = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return API.post(PROFILE_IMAGE, formData);
};

const removeImage = () => API.post('/auth-service/remove-profile-image');

const ProfileService = { updateProfile, sendContactOtp, getImage, saveImage, removeImage };

export default ProfileService;
