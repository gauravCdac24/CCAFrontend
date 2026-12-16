import ViewIntentUniqueCode from "./ViewIntentUniqueCode";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../layout/MainLayout/PageActions';

const IntentUniqueCode = () => {

    const navigate = useNavigate();

    const addUniqueCode = () =>{

        navigate("/admin/iuniquecode/adduniquecode");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addUniqueCode}>
                            Generate Intent Code
                        </Button></PageActions>
                
                <ViewIntentUniqueCode />


            </Box>
        
    )

}

export default IntentUniqueCode;