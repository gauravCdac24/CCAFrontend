import { Button } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PageActions from '../../../../layout/MainLayout/PageActions';
import FormWrapper from '../../../global/util/FormWrapper';
import SingleUserTracker from './SingleUserTracker';

/** History of one licensed CA. `id` is the encrypted username, which SingleUserTracker decrypts. */
const ViewHistory = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);

    return (
        <>
            <PageActions>
                <Button variant="contained" onClick={() => navigate(`${rolePath}/cawisehistory`, { replace: true })}>
                    Back
                </Button>
            </PageActions>
            <FormWrapper headingText="Licensee History" wrapperWidth="900px">
                <SingleUserTracker username={id} />
            </FormWrapper>
        </>
    );
};

export default ViewHistory;
