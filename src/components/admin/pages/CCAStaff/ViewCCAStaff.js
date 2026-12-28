import { useEffect, useMemo, useState } from 'react';
import {Box, Link } from '@mui/material';
import CCAStaffService from '../../../../service/AdminService/CCAStaffService';
import RoleMasterService from '../../../../service/AdminService/RoleMasterService';
import showAlert from '../../../global/common/MessageBox/AlertService';
import dateFormatter from '../../../global/util/DateFormatter';
import CustomTable from '../../../global/util/CustomTable';
import { useNavigate } from 'react-router-dom';
import { encrypt } from '../../../global/util/EncryptDecrypt';
import { useSelector } from "react-redux";
import ViewCCAStaffDetails from './ViewCCAStaffDetails';
import ActionButton from '../../../global/common/ActionButton';

const ViewCCAStaff = () => {
    const [allCCAStaffList, setAllCCAStaffList] = useState([]);
    // staffId -> whether any role is assigned; a missing entry means not loaded.
    const [hasRoleByStaffId, setHasRoleByStaffId] = useState({});
    const [isLoading, setLoading] = useState(false);
    const navigate = useNavigate();

    const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);

    const loadAssignedRoles = async (staffList) => {
        const results = await Promise.allSettled(
            staffList.map((staff) => RoleMasterService.getDetailsByUserid(staff.staffId))
        );
        const hasRole = {};
        results.forEach((result, index) => {
            if (result.status === 'fulfilled' && Array.isArray(result.value.data)) {
                hasRole[staffList[index].staffId] = result.value.data.length > 0;
            }
        });
        setHasRoleByStaffId(hasRole);

        if (Object.keys(hasRole).length < staffList.length) {
            showAlert({
                messageTitle: 'Error',
                messageContent: 'Role details could not be loaded for some employees. Please try again later.',
                confirmText: 'OK',
            });
        }
    };

    const getAllCCAStaff = () => {
        setLoading(true);

        CCAStaffService.getAllCCAStaffList()
            .then((response) => {
                const list = response.data.map((obj, index) => {
                    obj['id'] = index + 1;
                    obj['created'] = dateFormatter(obj.created);
                    obj['updated'] = dateFormatter(obj.updated);
                    obj['fullname'] = `${obj.salutation || ''} ${obj.firstName || ''} ${obj.middleName || ''} ${obj.lastName || ''}`.trim();
                    obj['mobileNo'] = `+91 - ${obj.mobileNo}`
                    return obj;
                });
                setAllCCAStaffList(list);
                loadAssignedRoles(list);
            })
            .catch((err) => {
                showAlert({
                    messageTitle: 'Error',
                    messageContent: 'Error fetching cca staff list. Please try again later.',
                    confirmText: 'OK',
                });
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        getAllCCAStaff();
    }, []);

    const viewCCAStaff = (cid) => {
        const ccaStaff = allCCAStaffList.find((obj) => obj.id === cid);
        if (ccaStaff) {
            showAlert({
                messageTitle: 'View Registered Employee',
                messageContent: <ViewCCAStaffDetails ccaStaffObj={ccaStaff} hasLogin={hasRoleByStaffId[ccaStaff.staffId] === true} />,
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        } else {
            showAlert({
                messageTitle: 'View Registered Employee',
                messageContent: 'Error in getting cca staff details, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };

    const editCCAStaff = (cid) => {
        const ccaStaff = allCCAStaffList.find((obj) => obj.id === cid);
        if (ccaStaff) {
            const encryptedId = encodeURIComponent(encrypt(ccaStaff.staffId));
            navigate(`${routeRootPath}/ccastaff/editccastaff/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: 'Edit Registered Employee',
                messageContent: 'Error in updating cca staff details, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };

    const openRolePage = (staffId, page) => {
        const encryptedId = encodeURIComponent(encrypt(staffId));
        navigate(`${routeRootPath}/addrole/${page}/${encryptedId}`);
    };

    const columns = useMemo(
        () => [
            { field: 'id', headerName: 'Sl. No.', resizable: false, width: 100 },
            { field: 'fullname', headerName: 'Name', resizable: false, width: 200},
            { field: 'designation', headerName: 'Designation', resizable: false, width: 150},
            { field: 'mobileNo', headerName: 'Mobile Number', resizable: false, width: 130},
            { field: 'emailId', headerName: 'Email Id', resizable: false, width: 200,
                renderCell: (params)=>(
                    <Box component='span'><Link href={`mailto:${params.row.emailId}`}>{(params.row.emailId.replace('@', '[at]')).replace('.', '[dot]')}</Link></Box>
                )
            },
            { field: 'created', headerName: 'Created', resizable: false, width: 150 },
            { field: 'updated', headerName: 'Updated', resizable: false, width: 150 },
           
            {
                field: 'action',
                headerName: 'Action',
                resizable: false,
                flex: 1,
                minWidth: 200,
                sortable: false,
                renderCell: (params) => (
                    <>
                        <ActionButton
                            label="View"
                            color="success"
                            onClick={() => viewCCAStaff(params.id)}
                        />
                        <ActionButton
                            label="Edit"
                            color="info"
                            onClick={() => editCCAStaff(params.id)}
                        />
                        {hasRoleByStaffId[params.row.staffId] === false && (
                            <ActionButton
                                label="Assign Role"
                                onClick={() => openRolePage(params.row.staffId, 'addassignedrole')}
                            />
                        )}
                        {hasRoleByStaffId[params.row.staffId] === true && (
                            <ActionButton
                                label="Edit Role"
                                onClick={() => openRolePage(params.row.staffId, 'editassignedrole')}
                            />
                        )}
                    </>
                ),
            },
        ],
        [allCCAStaffList, hasRoleByStaffId]
    );

    return (
        <>
            <CustomTable columns={columns} rows={allCCAStaffList} hideColumnsForExport={['Action']} pageSizeOptions={[10, 25, 50, 100]} />
        </>
    );
};

export default ViewCCAStaff;
