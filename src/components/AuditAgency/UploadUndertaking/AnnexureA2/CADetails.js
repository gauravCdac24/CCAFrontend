import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  TextField,
  Button,
  IconButton,
  Collapse,
  FormHelperText,
  Grid,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import showAlert from '../../../global/common/MessageBox/AlertService';
import AnnexureService from '../../../../service/AnnexureA2Service/AnnexureService';
import stringToDateFormat from '../../../global/util/DateUtil';
import { useParams } from 'react-router-dom';
import { decrypt } from '../../../global/util/EncryptDecrypt';
import { parseAnnualAuditRouteId } from '../../../global/util/annualAuditSchedule';
import { useAnnexureReadOnly } from './AnnexureReadOnlyContext';

// Regex validation patterns
const NAME_PATTERN = /^[A-Za-z, ]+$/;
const STRING_PATTERN = /^[A-Za-z0-9().,&\-\s]+$/;
const DESCRIPTION_PATTERN = /^[A-Za-z0-9 ]+$/;

const CADetails = () => {

  const {id}=useParams();
 const applicantUserName = parseAnnualAuditRouteId(id).userName;
 const annexureReadOnly = useAnnexureReadOnly();

  const [caData, setCaData] = useState([
    { id: 1, description: 'CA Software', developedBy: '', databaseUsed: '', certification: '', lastSecurityAudit: '' },
    { id: 2, description: 'OCSP', developedBy: '', databaseUsed: '', certification: '', lastSecurityAudit: '' },
    { id: 3, description: 'TSA', developedBy: '', databaseUsed: '', certification: '', lastSecurityAudit: '' },
    { id: 4, description: 'RA Software', developedBy: '', databaseUsed: '', certification: '', lastSecurityAudit: '' },
    { id: 5, description: 'eSign service software', developedBy: '', databaseUsed: '', certification: '', lastSecurityAudit: '' },
    { id: 6, description: 'Website', developedBy: '', databaseUsed: '', certification: '', lastSecurityAudit: '' },
  ]);

  const [annexure, setAnnexure] = useState({
    userName: applicantUserName,
    apiNum: '9',
    auditorVerification:''
})

useEffect(() => {
     
  setAnnexure((prevState) => ({
      ...prevState,
      userName: applicantUserName,
  }));
}, [applicantUserName]); 

const handleChanges = (e, field) => {
  setAnnexure(prevState => ({
      ...prevState,
      auditorVerification: field === 'remarks' ? e.target.value : prevState.auditorVerification
  }));
};

  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [isFormValid, setIsFormValid] = useState(true); // Track form validity

  const [isLoading, setLoading] = useState(false);

  const countWords = (str) => {

      return str.trim().split(/\s+/).filter(Boolean).length;

  }

  const getCASoftwareDetailsDetails = async () =>{

      setLoading(true);
      try{
          const response = await AnnexureService.getAuditorVerification(annexure);

          console.log('CA Software details:', response.data);

          const data = response?.data?.caSwWebDetails||[];
          if(data){

              
              const list = data.map((obj, index) => {
                  obj['id'] = index + 1;
                  obj['lastSecurityAudit'] = stringToDateFormat(obj.lastSecurityAudit, "yyyy-MM-dd");
                  return obj;
              });

              setCaData(list);

              setAnnexure(prevState => ({
                ...prevState,
                auditorVerification: response?.data?.auditorVerification
            }));

          }

          setLoading(false);


      }catch(err){
          setLoading(false);
      }

  }

  useEffect(()=>{

    getCASoftwareDetailsDetails();

  }, [])

  // Handle field changes and validate input
  const handleChange = (id, field, value) => {
    setCaData((prevData) =>
      prevData.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  // Validate form fields
  const validateForm = () => {
    let errorMsgs = {};
    let valid = true;

    caData.forEach((row) => {
      if (!row.description.trim()) {
        errorMsgs[`${row.id}-description`] = 'Description cannot be empty';
        valid = false;
      } else if (row.description.length < 3 || row.description.length > 50) {
        errorMsgs[`${row.id}-description`] = 'Description length must be between 3 and 50 characters';
        valid = false;
      } else if (!DESCRIPTION_PATTERN.test(row.description)) {
        errorMsgs[`${row.id}-description`] = 'Only alphabets, numbers, and spaces are allowed';
        valid = false;
      }

      if (!row.developedBy.trim()) {
        errorMsgs[`${row.id}-developedBy`] = 'Developed By cannot be empty';
        valid = false;
      } else if (row.developedBy.length < 3 || row.developedBy.length > 64) {
        errorMsgs[`${row.id}-developedBy`] = 'Length must be between 3 and 64 characters';
        valid = false;
      } else if (!NAME_PATTERN.test(row.developedBy)) {
        errorMsgs[`${row.id}-developedBy`] = 'Only alphabets, commas, and spaces are allowed';
        valid = false;
      }

      if (!row.databaseUsed.trim()) {
        errorMsgs[`${row.id}-databaseUsed`] = 'Database Used cannot be empty';
        valid = false;
      } else if (row.databaseUsed.length < 3 || row.databaseUsed.length > 30) {
        errorMsgs[`${row.id}-databaseUsed`] = 'Length must be between 3 and 30 characters';
        valid = false;
      } else if (!NAME_PATTERN.test(row.databaseUsed)) {
        errorMsgs[`${row.id}-databaseUsed`] = 'Only alphabets, commas, and spaces are allowed';
        valid = false;
      }

      if (!row.certification.trim()) {
        errorMsgs[`${row.id}-certification`] = 'Certification cannot be empty';
        valid = false;
      } else if (row.certification.length < 3 || row.certification.length > 64) {
        errorMsgs[`${row.id}-certification`] = 'Length must be between 3 and 64 characters';
        valid = false;
      } else if (!STRING_PATTERN.test(row.certification)) {
        errorMsgs[`${row.id}-certification`] = 'Only alphabets, numbers, characters ().,&- are allowed';
        valid = false;
      }

      if (!row.lastSecurityAudit.trim()) {
        errorMsgs[`${row.id}-lastSecurityAudit`] = 'Please select a valid audit date';
        valid = false;
      }
    });

    setErrors(errorMsgs);
    setIsFormValid(valid);
    return valid;
  };

  // Handle Add button click
  const handleAdd = async() => {
    // const formErrors = validateForm();
    // setErrors(formErrors);

    // if (Object.keys(formErrors).length === 0) {
     
      setLoading(true); 
      try {
       
        const response = await AnnexureService.addAuditorVerification(annexure);
        
        setLoading(false);
  
        showAlert({
          messageTitle: 'Add CA Software/Website',
          messageContent: response.data,
          confirmText: 'Ok',
        });
  
        getCASoftwareDetailsDetails();
  
      } catch (err) {
        setLoading(false); 
  
        showAlert({
          messageTitle: 'Error',
          messageContent: err.response?.data
            ? typeof err.response.data === 'object'
              ? 'Your request cannot be processed at this time. Please try again later.'
              : err.response.data
            : 'Your request cannot be processed at this time. Please try again later.',
          confirmText: 'Ok',
        });
      }
    // } else {
    //   console.log('Form has errors:', formErrors);
    //   setErrors(formErrors);
    // }
  };

  return (
    <Box>
      {/* Header with Collapse Toggle */}
      <Box display="flex" alignItems="center">
        <Typography variant="h6" sx={{ color: 'primary.main' }} gutterBottom>
          9. Details of CA Software/Website
        </Typography>
        <Box sx={{ marginLeft: 'auto' }}>
          <IconButton onClick={() => setOpen(!open)} sx={{ color: 'primary.main' }}>
            {open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
      </Box>

      {/* Collapsible Section */}
      <Collapse in={open}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'tablecolor.main', color: 'tablecolor.text' }}>
                <TableCell sx={{ border: 0.5, fontWeight: 'bold' }}>S. No.</TableCell>
                <TableCell sx={{ border: 0.5, fontWeight: 'bold' }}>Description</TableCell>
                <TableCell sx={{ border: 0.5, fontWeight: 'bold' }}>Developed By</TableCell>
                <TableCell sx={{ border: 0.5, fontWeight: 'bold' }}>Database Used</TableCell>
                <TableCell sx={{ border: 0.5, fontWeight: 'bold' }}>Certification</TableCell>
                <TableCell sx={{ border: 0.5, fontWeight: 'bold' }}>Last Security Audit</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {caData.map((row) => (
                <TableRow key={row.id}>
                  <TableCell sx={{ border: 0.5 }}>{row.id}</TableCell>
                  <TableCell sx={{ border: 0.5 }}>{row.description}</TableCell>
                  <TableCell sx={{ border: 0.5 }}>
                    <TextField
                      disabled
                      value={row.developedBy}
                      onChange={(e) => handleChange(row.id, 'developedBy', e.target.value)}
                      fullWidth
                      error={!!errors[`${row.id}-developedBy`]}
                      helperText={errors[`${row.id}-developedBy`]}
                    />
                  </TableCell>
                  <TableCell sx={{ border: 0.5 }}>
                    <TextField
                      disabled
                      value={row.databaseUsed}
                      onChange={(e) => handleChange(row.id, 'databaseUsed', e.target.value)}
                      fullWidth
                      error={!!errors[`${row.id}-databaseUsed`]}
                      helperText={errors[`${row.id}-databaseUsed`]}
                    />
                  </TableCell>
                  <TableCell sx={{ border: 0.5 }}>
                    <TextField
                      disabled
                      value={row.certification}
                      onChange={(e) => handleChange(row.id, 'certification', e.target.value)}
                      fullWidth
                      error={!!errors[`${row.id}-certification`]}
                      helperText={errors[`${row.id}-certification`]}
                    />
                  </TableCell>
                  <TableCell sx={{ border: 0.5 }}>
                    <TextField
                      disabled
                      type="date"
                      value={row.lastSecurityAudit}
                      onChange={(e) => handleChange(row.id, 'lastSecurityAudit', e.target.value)}
                      fullWidth
                      error={!!errors[`${row.id}-lastSecurityAudit`]}
                      helperText={errors[`${row.id}-lastSecurityAudit`]}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Box>
        <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h6" style={{ marginTop: '10px' }}>Auditor Remarks</Typography>
              <TextField
                multiline
                rows={4}
                variant="outlined"
                value={annexure.auditorVerification}
                fullWidth
                disabled={annexureReadOnly}
                onChange={(e) => handleChanges(e, 'remarks')}

                InputProps={{
                  style: {
                    padding: '10px',
                  },
                }}
              />
            </Grid>
          </Grid>
        </Box>

        {/* Add Button */}
        <Box display="flex" justifyContent="right" mt={3} sx={{ gap: 2 }}>
          <Button variant="contained" color="primary" sx={annexureReadOnly ? { display: 'none' } : undefined} onClick={handleAdd}>
            ADD
          </Button>
        </Box>
      </Collapse>
    </Box>
  );
};

export default CADetails;
