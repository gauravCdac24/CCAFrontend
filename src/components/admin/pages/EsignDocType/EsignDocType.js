import ViewEsignDocType from "./ViewEsignDocType";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { useSelector } from "react-redux";
import PageActions from '../../../../layout/MainLayout/PageActions';

const EsignDocType = () => {

    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);

    const addEsignDocType = () =>{

        navigate(`${rolePath}/esigndoctype/addesigndoctype`);

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addEsignDocType}>
                            Add eSign Document Type
                        </Button></PageActions>
                
                <ViewEsignDocType />


            </Box>
        
    )

}

export default EsignDocType;