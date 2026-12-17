import { useSelector } from 'react-redux';
import CCAOfficerDashboard from './CCAOfficer/CCAOfficerDashboard';
import LicenseeDashboard from './Licensee/LicenseeDashboard';

/** Page at /dashboard: an ex-licensee sees their own figures, the review committee and audit agencies those of all CAs. */
const SharedDashboard = () => {
    const currentRole = useSelector((state) => state.jwtAuthentication.currentRole);
    return currentRole === 'ROLE_EXLICENSEE' ? <LicenseeDashboard /> : <CCAOfficerDashboard />;
};

export default SharedDashboard;
