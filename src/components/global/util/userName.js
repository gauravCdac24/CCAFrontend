import AuthService from '../../../service/AuthService/AuthService';
import { decrypt } from './EncryptDecrypt';

/** Usernames in createdBy / updatedBy columns are stored encrypted, older ones as plain text. */
export const plainUserName = (stored) => {
    if (!stored) {
        return '';
    }
    const decrypted = decrypt(stored);
    return decrypted && /^[\x20-\x7E]+$/.test(decrypted) ? decrypted : stored;
};

/** Full names by username. A user that cannot be found is left out. */
export const getFullNames = async (userNames) => {
    const entries = await Promise.all([...new Set(userNames.filter(Boolean))].map(async (userName) => {
        try {
            const { data } = await AuthService.getUserLoginByUsername(userName);
            const fullName = [data?.salutation, data?.firstName, data?.middleName, data?.lastName]
                .map((part) => part?.trim())
                .filter(Boolean)
                .join(' ');
            return [userName, fullName];
        } catch {
            return [userName, ''];
        }
    }));
    return Object.fromEntries(entries.filter(([, fullName]) => fullName));
};
