import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardService from "../../../../service/DashboardService/DashboardService";
import CustomTable from "../../../global/util/CustomTable";
import { timeStampToDate } from "../../../global/util/TimestampConverter";
import { formatLicenseCountdown, getLicenseCountdownTarget } from "../../../global/util/licenseCountdown";
import DaysLeftCell from "../../../global/util/DaysLeftCell";
import { Box, Link } from "@mui/material";
import { useNavigate } from "react-router-dom";
import showAlert from "../../../global/common/MessageBox/AlertService";
import ActionButton from "../../../global/common/ActionButton";
import { encrypt } from "../../../global/util/EncryptDecrypt";
import { useSelector } from "react-redux";

const RegisteredCA = () => {
    const [registeredCAList, setRegisteredCAList] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const rolePath = useSelector((state)=>state.jwtAuthentication.rolePath);

    const getCAList = async () => {
        setLoading(true);
        try {
            const response = await DashboardService.getAllActiveCA();

            const list = response.data.map((obj, index) => {
                const countdownTarget = getLicenseCountdownTarget(obj.expiryDate, obj.issueDate)?.getTime() ?? null;
                const row = {
                    id: index + 1,
                    caId: obj.caId, // Make sure caId exists in response
                    licenseName: obj.licenseName,
                    userName: obj.userName,
                    issueDate: timeStampToDate(obj.issueDate),
                    expiryDate: obj.expiryDate ? timeStampToDate(obj.expiryDate) : '-',
                    countdownTarget,
                };
                Object.defineProperty(row, 'daysLeft', {
                    enumerable: true,
                    get() {
                        return formatLicenseCountdown(countdownTarget);
                    },
                });
                return row;
            });

            setRegisteredCAList(list);
        } catch (err) {
            console.error("Failed to fetch CA list", err);
            showAlert({
                messageTitle: 'Error',
                messageContent: 'Unable to load licensed CAs. Please try again.',
                confirmText: 'Ok',
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getCAList();
    }, []);


    const openCATracker = useCallback((userName) => {
        if (!userName) {
            showAlert({
                messageTitle: 'Licensee History',
                messageContent: 'No username is recorded for this CA, so its history cannot be opened.',
                confirmText: 'Ok',
            });
            return;
        }
        const encryptedId = encodeURIComponent(encrypt(userName));
        navigate(`${rolePath}/cawisehistory/licenseehistory/${encryptedId}`);
    }, [navigate, rolePath]);

    const columns = useMemo(() => [
        { field: 'id', headerName: 'Sl. No.', resizable: false, width: 90 },
        {
            field: 'licenseName', headerName: 'Licensed CA', resizable: false, width: 350,
            renderCell: (params) => (
                <Box component="span">
                    <Link
                        sx={{ cursor: "pointer" }}
                        onClick={() => openCATracker(params.row.userName)}
                        underline="hover"
                    >
                        {params.row.licenseName}
                    </Link>
                </Box>
            )
        },
        { field: 'issueDate', headerName: 'Date of grant of Licence', resizable: false, width: 200 },
        { field: 'expiryDate', headerName: 'Licence Valid upto', resizable: false, width: 200 },
        {
            field: 'daysLeft',
            headerName: 'Days Left',
            description: 'Year:Months:Days HH:MM:SS remaining in the 5-year licence term',
            resizable: false,
            width: 220,
            renderCell: (params) => (
                <DaysLeftCell target={params.row.countdownTarget} />
            ),
        },
        {
            field: 'action', headerName: 'Action', resizable: false, sortable: false, width: 120,
            renderCell: (params) => (
                <ActionButton label="View" color="success" onClick={() => openCATracker(params.row.userName)} />
            ),
        },
    ], [openCATracker]);

    return (
        <CustomTable
            customTitle="Licensed CA"
            columns={columns}
            rows={registeredCAList}
            loading={loading}
            hideColumnsForExport={['Action']}
            pageSizeOptions={[10, 25, 50, 100]}
        />
    );
};

export default RegisteredCA;
