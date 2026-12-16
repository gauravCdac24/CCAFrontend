import ViewEKYCMode from "./ViewEKYCMode";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { useSelector } from "react-redux";
import PageActions from '../../../../layout/MainLayout/PageActions';

const EKYCMode = () => {

    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);

    const addEKYCMode = () =>{

        navigate(`${rolePath}/ekycmode/addekycmode`);

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addEKYCMode}>
                            Add eKYC Mode
                        </Button></PageActions>
                
                <ViewEKYCMode />


            </Box>
        
    )

}

export default EKYCMode;