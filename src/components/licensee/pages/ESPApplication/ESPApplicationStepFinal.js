import { Box, Button, Checkbox, FormControlLabel } from "@mui/material";
import { useState } from "react";
import ESPApplicationService from "../../../../service/ESPApplicationService/ESPApplicationService";
import LoaderProgress from "../../../global/common/LoaderProgress";
import { Section } from "./espFormParts";
import showAlert from "../../../global/common/MessageBox/AlertService";
import PreviewApplication from "./PreviewApplication";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { decrypt } from "../../../global/util/EncryptDecrypt";


const undertakingText = `
Whoever makes any misrepresentation to, or suppresses any material fact from the Controller or the Certifying Authority for obtaining any licence or electronic signature Certificate, as the case may be, shall be punished with imprisonment for a term which may extend to two years, or with fine which may extend to one lakh rupees, or with both.
`;

const ESPApplicationStepFinal = ({handleBack}) => {

  const [isChecked, setIsChecked] = useState(false);
  const [isLoading, setLoading] = useState(false);
    
  const navigate = useNavigate();
  const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);


  const confirmSubmit = () => {
    
    setLoading(true);
    ESPApplicationService.submitApplication()
    .then((response)=>{

      let isReviewed = decrypt(response.data)==="Review";
     
      showAlert({
        messageTitle: 'Success',
        messageContent: isReviewed?(<>You have successfully submitted the application.</>):(<><p>Your application has been successfully submitted.</p><p>Your Application Number is <b>{decrypt(response.data)}</b></p></>),
        confirmText: 'Ok',
        onConfirm: ()=>navigate(`${rolePath}/viewlicense`),
        enableHeaderCloseBtn: false,
        disableOutsideKeyDown: true,
    });



    })
    .catch((err)=>{
      //ErrorMessage("Error", "Unable to submit application, try again.");
      showAlert({
        messageTitle: 'Error',
        messageContent: 'Unable to submit application, try again.',
        enableHeaderCloseBtn: false,
        disableOutsideKeyDown: true,
        confirmText: 'Ok',
    })
    })
    .finally(()=>{
      setLoading(false);
    })

  }



  const handleFormSubmit = (e) => {
    e.preventDefault();
      showAlert({
        messageTitle: 'Confirm',
        messageContent:"Are you sure you want to submit the application.",
        confirmText: 'Yes',
        closeText: 'No',
        onConfirm: ()=>confirmSubmit(),
        enableHeaderCloseBtn: false,
        disableOutsideKeyDown: true,
    });

  };

  const previewApplication = () => {


    showAlert({
        messageTitle: 'Preview',
        messageContent:(<><PreviewApplication /></>),
        confirmText: 'Ok',
        enableHeaderCloseBtn: true,
        disableOutsideKeyDown: true,
        fullWidth: true,
        maxWidth: "md"
    });


  }

  return (
    <>
      <LoaderProgress open={isLoading} />

      <Box component="form" noValidate onSubmit={handleFormSubmit}>
        <Section title="Undertaking" titleId="undertakingTitle" hint="Preview the application, then accept the undertaking to submit it.">
          <Box className="form-check-list">
            <FormControlLabel
              control={<Checkbox name="undertaking" checked={isChecked} onChange={() => setIsChecked(!isChecked)} />}
              label={undertakingText.trim()}
            />
          </Box>
        </Section>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
          <Button type="button" variant="contained" onClick={handleBack} sx={{ mr: 'auto' }}>Back</Button>
          <Button type="button" variant="contained" onClick={previewApplication}>Preview</Button>
          <Button type="submit" variant="contained" color="primary" disabled={!isChecked}>Submit Application</Button>
        </Box>
      </Box>
    </>
  );
}

export default ESPApplicationStepFinal;
