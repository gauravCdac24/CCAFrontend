import ViewCountry from "./ViewCountry";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const Country = () => {

    const navigate = useNavigate();

    const addCountry = () =>{

        navigate("/admin/country/addcountry");

    }

    return(
        
            <Box component="div">

                <PageActions>
                    <Button variant="contained" startIcon={<AddIcon />} onClick={addCountry}>Add Country</Button>
                </PageActions>

                <ViewCountry />


            </Box>
        
    )

}

export default Country;