import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { useSelector } from "react-redux";
import ViewDocument from "./ViewDocument";
import PageActions from '../../../../layout/MainLayout/PageActions';

const Document = () => {

    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);

    const addDocument = () =>{

        navigate(`${rolePath}/documentName/adddocumentName`);

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addDocument}>
                            Add Document
                        </Button></PageActions>
                
                <ViewDocument />


            </Box>
        
    )

}

export default Document;