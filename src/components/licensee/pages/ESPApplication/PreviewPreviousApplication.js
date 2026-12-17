import ESPApplicationService from '../../../../service/ESPApplicationService/ESPApplicationService';
import EspApplicationPreview from './EspApplicationPreview';

const PreviewPreviousApplication = ({ espappid }) => (
    <EspApplicationPreview load={() => ESPApplicationService.getPreviewById(espappid)} />
);

export default PreviewPreviousApplication;
