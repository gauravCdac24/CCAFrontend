import ViewSubService from "./ViewSubService";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const SubService = () => {

    const navigate = useNavigate();

    const addSubService= () =>{

        navigate("/admin/subservice/addsubservice");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addSubService}>
                            Add Sub Service
                        </Button></PageActions>
                
                <ViewSubService />


            </Box>
        
    )

}

export default SubService;