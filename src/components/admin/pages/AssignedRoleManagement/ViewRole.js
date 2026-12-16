import { useEffect, useMemo, useState } from 'react';
import {Box, Link } from '@mui/material';
import CCAStaffService from '../../../../service/AdminService/CCAStaffService';
import showAlert from '../../../global/common/MessageBox/AlertService';
import dateFormatter from '../../../global/util/DateFormatter';
import CustomTable from '../../../global/util/CustomTable';
import { useNavigate } from 'react-router-dom';
import { encrypt } from '../../../global/util/EncryptDecrypt';
import { useSelector } from "react-redux";
// import ViewCCAStaffDetails from './ViewCCAStaffDetails';
// import ViewRoleDetails from '../RoleManagement/ViewRoleDetails';
import AddRole from './AddRole';
import ViewRoleDetails from './ViewRoleDetails';
import ActionButton from '../../../global/common/ActionButton';

const ViewRole = () => {
    const [allCCAStaffList, setAllCCAStaffList] = useState([]);
    const [isLoading, setLoading] = useState(false);
    const navigate = useNavigate();

    const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);

    const getAllCCAStaff = () => {
        setLoading(true);

        CCAStaffService.getAllCCAStaffList()
            .then((response) => {
                const list = response.data.map((obj, index) => {
                    obj['id'] = `${obj.staffId || ''} `;
                    obj['created'] = dateFormatter(obj.created);
                    obj['updated'] = dateFormatter(obj.updated);
                    obj['fullname'] = `${obj.salutation || ''} ${obj.firstName || ''} ${obj.middleName || ''} ${obj.lastName || ''}`.trim()
                     obj['mobileNo'] = `+91 - ${obj.mobileNo}`
                    return obj;
                });
                setAllCCAStaffList(list);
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
        //alert(ccaStaff)
        if (ccaStaff) {
            const encryptedId = encodeURIComponent(encrypt(ccaStaff.staffId));
            navigate(`${routeRootPath}/addrole/viewassignedrole/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: 'View CCA Staff Role',
                messageContent: 'Error in getting View CCA Staff Role details, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };

     const addRole = (cid) => {

         const ccaStaff = allCCAStaffList.find((obj) => obj.id === cid);

        // alert(ccaStaff.staffId)
        if (ccaStaff) {
            const encryptedId = encodeURIComponent(encrypt(ccaStaff.staffId));
            navigate(`${routeRootPath}/addrole/addassignedrole/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: 'Edit CCA Staff',
                messageContent: 'Error in updating cca staff details, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };

    const editCCAStaff = (cid) => {
        const ccaStaff = allCCAStaffList.find((obj) => obj.id === cid);
        //alert(ccaStaff.staffId)
        if (ccaStaff) {
            const encryptedId = encodeURIComponent(encrypt(ccaStaff.staffId));
            navigate(`${routeRootPath}/addrole/editassignedrole/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: 'Edit CCA Staff',
                messageContent: 'Error in updating cca staff details, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };

    const columns = useMemo(
        () => [
            { field: 'id', headerName: 'Sl. No.', resizable: false },
            { field: 'fullname', headerName: 'Name', resizable: false, width: 200},
            { field: 'designation', headerName: 'Designation', resizable: false, width: 200},
            { field: 'mobileNo', headerName: 'Mobile Number', resizable: false, width: 200},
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
                minWidth: 150,
                sortable: false,
                renderCell: (params) => (
                    <>
                    <ActionButton
                        label="Add Role"
                        color="primary"
                        onClick={() => addRole(params.id)}
                    />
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

                    </>
                ),
            },
        ],
        [allCCAStaffList] 
    );

    return (
        <>
            <CustomTable columns={columns} rows={allCCAStaffList} hideColumnsForExport={['Action']} pageSizeOptions={[10, 25, 50, 100]} />
        </>
    );
};

export default ViewRole;
