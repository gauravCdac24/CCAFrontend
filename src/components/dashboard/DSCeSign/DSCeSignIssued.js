import ViewDSCeSignIssued from "./ViewDSCeSignIssued";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { useSelector } from "react-redux";
import PageActions from '../../../layout/MainLayout/PageActions';

const DSCeSignIssued = () => {

    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);

    const addDSCeSignIssued = () =>{

        navigate(`${rolePath}/dscesignissued/adddscesignissued`);

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addDSCeSignIssued}>
                            Add DSC & eSign Issued
                        </Button></PageActions>
                
                <ViewDSCeSignIssued />


            </Box>
        
    )

}

export default DSCeSignIssued;