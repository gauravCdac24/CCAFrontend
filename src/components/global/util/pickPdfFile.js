import showAlert from '../common/MessageBox/AlertService';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

/** The file chosen in a file input. Anything but a PDF of at most 5 MB is cleared and reported to the user. */
const pickPdfFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
        return undefined;
    }
    let error = '';
    if (!file.name.toLowerCase().endsWith('.pdf')) {
        error = 'Only PDF files are allowed.';
    } else if (file.size > MAX_FILE_SIZE) {
        error = 'File size should not exceed 5 MB.';
    }
    if (!error) {
        return file;
    }
    event.target.value = '';
    showAlert({
        messageTitle: 'Validation Error',
        messageContent: error,
        confirmText: 'Ok',
    });
    return undefined;
};

export default pickPdfFile;
