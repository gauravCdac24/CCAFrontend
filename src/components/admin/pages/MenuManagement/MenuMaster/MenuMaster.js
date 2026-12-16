import ViewMenuMaster from "./ViewMenuMaster";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const MenuMaster = () => {

    const navigate = useNavigate();

    const addMenuMaster = () =>{

        navigate("/admin/menumaster/addmenu");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addMenuMaster}>
                            Add Menu
                        </Button></PageActions>
                
                <ViewMenuMaster />


            </Box>
        
    )

}

export default MenuMaster;