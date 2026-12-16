import ViewSubMenuMaster from "./ViewSubMenuMaster";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const SubMenuMaster = () => {

    const navigate = useNavigate();

    const addSubMenuMaster = () =>{

        navigate("/admin/submenu/addsubmenu");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addSubMenuMaster}>
                            Add Sub Menu
                        </Button></PageActions>
                
                <ViewSubMenuMaster />


            </Box>
        
    )

}

export default SubMenuMaster;