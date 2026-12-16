import ViewCity from "./ViewCity";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const City = () => {

    const navigate = useNavigate();

    const addCity = () =>{

        navigate("/admin/city/addcity");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addCity}>
                            Add City
                        </Button></PageActions>
                
                <ViewCity />


            </Box>
        
    )

}

export default City;