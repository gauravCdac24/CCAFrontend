import ViewCCAStaff from "./ViewCCAStaff";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { useSelector } from "react-redux";
import PageActions from '../../../../layout/MainLayout/PageActions';


const CCAStaff = () => {

    const navigate = useNavigate();
    const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);

    const addCCAStaff = () =>{
        const path = `${routeRootPath}/ccastaff/addccastaff`;
        navigate(path);

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addCCAStaff}>
                            Register Employee
                        </Button></PageActions>
                
                <ViewCCAStaff />


            </Box>
        
    )

}

export default CCAStaff;