import ViewEsignAPISpecification from "./ViewEsignAPISpecification";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { useSelector } from "react-redux";
import PageActions from '../../../../layout/MainLayout/PageActions';

const EsignAPISpecification = () => {

    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);

    const addEsignAPISpecification = () =>{

        navigate(`${rolePath}/apispecification/addapispecification`);

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addEsignAPISpecification}>
                            Add eSign API Specification
                        </Button></PageActions>
                
                <ViewEsignAPISpecification />


            </Box>
        
    )

}

export default EsignAPISpecification;