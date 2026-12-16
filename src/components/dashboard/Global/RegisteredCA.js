import { useEffect, useMemo, useState } from "react";
import DashboardService from "../../../service/DashboardService/DashboardService";
import CustomTable from "../../global/util/CustomTable";
import { timeStampToDate } from "../../global/util/TimestampConverter";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import PageActions from '../../../layout/MainLayout/PageActions';

const RegisteredCA = () => {

    const [registeredCAList, setRegisteredCAList] = useState([]);
    const navigate = useNavigate();

    const getCAList = async () => {

        try{
            const response = await DashboardService.getAllActiveCA();

            const list = response.data.map((obj, index) => {
                obj['id'] = index + 1;
                obj['issueDate'] = timeStampToDate(obj.issueDate)
                obj['expiryDate'] = obj.expiryDate? timeStampToDate(obj.expiryDate) : '-'
                return obj;
            });

            setRegisteredCAList(list);


        }catch(err){

        }
    }

    useEffect(()=>{

        getCAList();

    }, [])



    const columns = useMemo(
        () => [
            { field: 'id', headerName: 'Sl. No.', resizable: false, width: 90 },
            { field: 'licenseName', headerName: 'Licensed CA', resizable: false, width: 350 },
            { field: 'issueDate', headerName: 'Date of grant of Licence', resizable: false, width: 200 },
            { field: 'expiryDate', headerName: 'Licence Valid upto', resizable: false, width: 200 }, 
        ],
        [registeredCAList] 
    );


    const handleBack = () => {
        navigate(-1);
    }


    return (
        <>

                <PageActions><Button variant="contained"  onClick={handleBack}>
                            Back
                        </Button></PageActions>

            <CustomTable customTitle = "Licensed CA" columns={columns} rows={registeredCAList}  hideColumnsForExport={['']} pageSizeOptions={[10, 25, 50, 100]} />
        </>
    );
}

export default RegisteredCA;