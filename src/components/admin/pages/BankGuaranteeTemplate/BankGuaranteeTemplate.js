import AddIcon from '@mui/icons-material/Add';
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ViewBankGuaranteeTemplate from './ViewBankGuaranteeTemplate';
import PageActions from '../../../../layout/MainLayout/PageActions';

const BankGuaranteeTemplate = () => {
    const navigate = useNavigate();

    const addTemplate = () => {
        navigate("/admin/bankguaranteeproof/addbankguaranteetemplate");
    };

    return (
        <Box component="div">
            <PageActions><Button variant="contained" startIcon={<AddIcon />} onClick={addTemplate}>
                        Add Bank guarantee template
                    </Button></PageActions>
            <ViewBankGuaranteeTemplate />
        </Box>
    );
};

export default BankGuaranteeTemplate;
