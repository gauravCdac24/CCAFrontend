import ViewESignAPIVersion from "./ViewESignAPIVersion";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { useSelector } from "react-redux";
import PageActions from '../../../../layout/MainLayout/PageActions';

const ESignAPIVersion = () => {

    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);

    const addAPIVersion = () =>{

        navigate(`${rolePath}/apiversion/addapiversion`);

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addAPIVersion}>
                            Add API Version
                        </Button></PageActions>
                
                <ViewESignAPIVersion />


            </Box>
        
    )

}

export default ESignAPIVersion;