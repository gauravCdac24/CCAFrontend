import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import ViewApplicationForm from './ViewApplicationForm';
import { useEffect, useState } from 'react';
import showAlert from '../../../global/common/MessageBox/AlertService';
import { useSelector } from 'react-redux';
import ApplicationForms from '../../../../service/NewLicenseService/ApplicationForm';
import PageActions from '../../../../layout/MainLayout/PageActions';

const ApplicationForm = () => {
    const navigate = useNavigate();

    const addApplicationForm = () => {
        navigate("/applicant/applicationform/addapplicationform");
    };

    const [isLoading, setLoading] = useState(false);
    const userName = useSelector((state) => state.jwtAuthentication.username);
    const [allApplicationFormList, setAllApplicationFormList] = useState(null); // Initialize as null or empty object

    const getAllApplicationForm = () => {
        setLoading(true);
        ApplicationForms.getApplicationDetailsFormByUsername(userName)
            .then((response) => {
                console.log(response.data);

                // Extracting the intentApp object
                const intentApp = response.data.intentApp;

                if (intentApp) {
                    setAllApplicationFormList(intentApp);
                } else {
                    setAllApplicationFormList({});
                }
            })
            .catch((err) => {
                if (err.response?.status === 404) {
                    setAllApplicationFormList({});
                } else {
                    showAlert({
                        messageTitle: 'Error',
                        messageContent: 'Error fetching application data. Please try again later.',
                        confirmText: 'OK',
                    });
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        getAllApplicationForm();
    }, []);

    return (
        <Box component="div">
            <PageActions><Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={addApplicationForm}
                        disabled={allApplicationFormList && Object.keys(allApplicationFormList).length > 0} // Disable if data is found
                    >
                        New Application
                    </Button></PageActions>
            <ViewApplicationForm />
        </Box>
    );
};

export default ApplicationForm;
