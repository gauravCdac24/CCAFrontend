import { useEffect, useMemo, useState } from "react";
import DashboardService from "../../../../../../service/DashboardService/DashboardService";
import Grid  from "@mui/material/Grid2";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import CustomTable from "../../../../../global/util/CustomTable";
import LoaderProgress from "../../../../../global/common/LoaderProgress";
import { timeStampToDate } from "../../../../../global/util/TimestampConverter";
import PageActions from '../../../../../../layout/MainLayout/PageActions';

const AnnualAuditOnTime = () => {

    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();


     const getAnnualAuditInitiatedOnTime = async () => {
    
            try{
                setIsLoading(true);
                const response = await DashboardService.getAnnualAuditInitiatedOnTime();
    
                const list = response.data.map((obj, index) => {
                    obj['id'] = index + 1;
                    obj['scheduleStartDate'] = timeStampToDate(obj.scheduleStartDate);
                    obj['actualStartDate'] = obj.actualStartDate != null ? timeStampToDate(obj.actualStartDate): '-';;
                    return obj;
                });
    
                setData(list);
                setIsLoading(false);
            }catch(err){
                setIsLoading(false);
            }
    
        }
    

    const downloadAnnualAuditInitiatedOnTime = async() => {


         try {
                    setIsLoading(true);
                    const response = await DashboardService.downloadAnnualAuditInitiatedOnTime();
                    console.log(response);
                    const blob = new Blob([response.data], { type: response.headers['content-type'] });
                    const link = document.createElement('a');
                    link.href = window.URL.createObjectURL(blob);
                    const contentDisposition = response.headers['content-disposition'];
                    const filename = "AnnualAuditInitiatedOnTime";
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
                { field: 'scheduleStartDate', headerName: 'Scheduled Audit Date', resizable: false, width: 200, headerAlign: 'center', align:'center' },
                { field: 'actualStartDate', headerName: 'Audit Start Date', resizable: false, width: 200, headerAlign: 'center', align:'center' }, 
            ],
            [data] 
        );


    useEffect(()=>{
        getAnnualAuditInitiatedOnTime();

    }, [])

    return(
        <>
            <LoaderProgress open={isLoading} />
            <PageActions><Button variant="contained"  sx={{mr: 2}} onClick={downloadAnnualAuditInitiatedOnTime}>
                            Download Report
                        </Button>
                        <Button variant="contained"  onClick={handleBack}>
                            Back
                        </Button></PageActions>

        <CustomTable customTitle = "Report on Annual Audits Initiated on Time" columns={columns} rows={data}  hideColumnsForExport={['']} pageSizeOptions={[10, 25, 50, 100]} />

        </>
    )

}

export default AnnualAuditOnTime;