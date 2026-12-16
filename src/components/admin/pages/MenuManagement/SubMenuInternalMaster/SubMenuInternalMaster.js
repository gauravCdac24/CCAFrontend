import ViewSubMenuMaster from "./ViewSubMenuInternalMaster";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const SubMenuInternalMaster = () => {

    const navigate = useNavigate();

    const addSubMenuInternal = () =>{

        navigate("/admin/internalsubmenu/addinternalsubmenu");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addSubMenuInternal}>
                            Add Sub Menu Internal
                        </Button></PageActions>
                
                <ViewSubMenuMaster />


            </Box>
        
    )

}

export default SubMenuInternalMaster;