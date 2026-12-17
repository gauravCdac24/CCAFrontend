import ESPApplicationService from '../../../../service/ESPApplicationService/ESPApplicationService';
import EspApplicationPreview from './EspApplicationPreview';

const PreviewApplication = () => <EspApplicationPreview load={ESPApplicationService.getPreview} />;

export default PreviewApplication;
