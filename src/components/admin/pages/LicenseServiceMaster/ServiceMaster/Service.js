import ViewService from "./ViewService";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const Service = () => {

    const navigate = useNavigate();

    const addService= () =>{

        navigate("/admin/service/addservice");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addService}>
                            Add Service
                        </Button></PageActions>
                
                <ViewService />


            </Box>
        
    )

}

export default Service;