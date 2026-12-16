import { useEffect, useMemo, useState } from "react";
import DashboardService from "../../../../../../service/DashboardService/DashboardService";
import Grid  from "@mui/material/Grid2";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import CustomTable from "../../../../../global/util/CustomTable";
import LoaderProgress from "../../../../../global/common/LoaderProgress";
import { timeStampToDate } from "../../../../../global/util/TimestampConverter";
import PageActions from '../../../../../../layout/MainLayout/PageActions';

const AnnualAuditSubmittedLate = () => {

    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();


     const getAnnualAuditSubmittedLate = async () => {
    
            try{
                setIsLoading(true);
                const response = await DashboardService.getAnnualAuditSubmittedLate();
    
                const list = response.data.map((obj, index) => {
                    obj['id'] = index + 1;
                    obj['scheduleSubmissionDate'] = timeStampToDate(obj.scheduleSubmissionDate);
                    obj['dateOfSubmission'] = obj.dateOfSubmission != null ? timeStampToDate(obj.dateOfSubmission): '-';
                    return obj;
                });
    
                setData(list);
                setIsLoading(false);
            }catch(err){
                setIsLoading(false);
            }
    
        }
    

    const downloadAnnualAuditSubmittedLate = async() => {


         try {
                    setIsLoading(true);
                    const response = await DashboardService.downloadAnnualAuditSubmittedLate();
                    console.log(response);
                    const blob = new Blob([response.data], { type: response.headers['content-type'] });
                    const link = document.createElement('a');
                    link.href = window.URL.createObjectURL(blob);
                    const contentDisposition = response.headers['content-disposition'];
                    const filename = "AnnualAuditSubmittedLate";
                    link.setAttribute('download', filename);
                    document.body.appendChild(link);
                    link.click();
                    link.parentNode.removeChild(link);
                    setIsLoading(false);
                } catch (error) {
                    console.error('Error downloading file:', error);
                    setIsLoading(false);
                }


    }
  

      const handleBack = () => {
        navigate(-1);
    }

        const columns = useMemo(
            () => [
                { field: 'id', headerName: 'Sl. No.', resizable: false, width: 90, headerAlign: 'center', align:'center' },
                { field: 'userName', headerName: 'CA Name', resizable: false, width: 350, headerAlign: 'center', align:'center' },
                { field: 'scheduleSubmissionDate', headerName: 'Scheduled Audit Submission Date', resizable: false, width: 200, headerAlign: 'center', align:'center' },
                { field: 'dateOfSubmission', headerName: 'Date of Submission', resizable: false, width: 200, headerAlign: 'center', align:'center' },
            ],
            [data] 
        );


    useEffect(()=>{
        getAnnualAuditSubmittedLate();

    }, [])

    return(
        <>
            <LoaderProgress open={isLoading} />
            <PageActions><Button variant="contained"  sx={{mr: 2}} onClick={downloadAnnualAuditSubmittedLate}>
                            Download Report
                        </Button>
                        <Button variant="contained"  onClick={handleBack}>
                            Back
                        </Button></PageActions>

        <CustomTable customTitle = "Report on Annual Audits Submitted Late" columns={columns} rows={data}  hideColumnsForExport={['']} pageSizeOptions={[10, 25, 50, 100]} />

        </>
    )

}

export default AnnualAuditSubmittedLate;