import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';
import { Box, Grid, Typography, TextField, FormControl, InputLabel, MenuItem, Select, FormHelperText, FormControlLabel, Checkbox, RadioGroup, Radio, Button, ListItemText, OutlinedInput, ListSubheader } from '@mui/material';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import ApplicationForm from '../../../../service/NewLicenseService/ApplicationForm';
import showAlert from '../../../global/common/MessageBox/AlertService';
import { useSelector } from 'react-redux';
import SubServiceMaster from '../../../../service/AdminService/SubServiceMaster';
import validatePattern from '../../../global/util/ValidatePattern';
import { getStepSuccessAlert, getStepErrorAlert } from '../../../global/util/applicationFormSteps';
import ApplicationReview from '../../../../service/NewLicenseService/ApplicationReview';
import CheckboxTreeView, { MUI_X_PRODUCTS } from './CheckboxTreeView'
import { defaultSelectedIds, idsFromServiceLabels, selectedServiceLabels, serviceFlagsFromLabels } from '../../../global/util/applicationServices';
import { bankNames } from '../../../global/util/bankNames';

const errorMessages = {
  bankName: {
    blank: "Bank Name cannot be empty.",
    
  },
  branch: {
    blank: "Branch cannot be empty.",
    length: "The length of Branch must be between 1 and 30 characters."
  },
  accountType: {
    blank: "Account Type is required."
  },
  accountNo: {
    blank: "Account Number cannot be empty.",
    length: "The length of Account Number must be between 1 and 30 characters."
  },
  draftNo: {
    blank: "Draft Number cannot be empty."
  },
  amount: {
    blank: "Amount cannot be empty."
  },
  passportExpiryDate: {
    blank: "Passport Expiry Date cannot be empty."
  }
};



/**
 * Bank details and CCA services, stored together in one record.
 * `section="services"` is the services step of the individual application. `section="bank"` is the bank
 * part embedded in another step's form, which calls `validate()` and `save()` through the ref.
 * Either way the other part is sent back as it was loaded.
 */
const AdditionalDetails = forwardRef(({ handleNext, handleBack, section }, ref) => {
  const showBank = section !== 'services';
  const showServices = section !== 'bank';

  const userName = useSelector((state)=>state.jwtAuthentication.username);
  const appTypeMasterId= useSelector((state)=>state.licenseApplication.applicationType);
  console.log(userName);
  console.log(appTypeMasterId);
    const AccountType = ["Saving", "Current", "Salary"];
  const [selectedOption, setSelectedOption] = useState('no');
  const [knownByOtherName, setKnownByOtherName] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [basicDetailsFormValues, setBasicDetailsFormValues] = useState({
    bankDetails: {
      bankDetailsId:'',
      bankName: '',
      branch: '',
      accountType: '',
      accountNo: '',
    },
    bankDraft: {
      bankDraftId:'',
      bankName: '',
      transactionType: '',
      draftNo: '',
      issueDate: '',
      amount: '',
    },
    knownByOtherName: false,
    DSC: true,
    eSign: false,
    TimeStamp: false,
    SSL: false,
    userName:'',
  });


  useEffect(() => {
    if (userName) {
      setBasicDetailsFormValues((prevState) => ({
        ...prevState,
        userName: userName, // Only update when userName exists
      }));
    }
  }, [userName]);

  console.log("basic====>"+JSON.stringify(basicDetailsFormValues));


  const[applicationReviewData,setApplicatioReviewData]=useState([])
      useEffect(() => {
        setLoading(true);
        ApplicationReview.getAllApplicationReviewByUserName(userName)
            .then((data) => {
                console.log("data.dtaa===>",data.data)
                setApplicatioReviewData(data.data);
                setLoading(false);
            })
            .catch(error => {
                console.error("Error fetching application types:", error);
                setLoading(false);
            });
    }, [userName]);

console.log("applicationReviewData===>",applicationReviewData)

const isFieldEnabled = (fieldName) => {
  // Log the applicationReviewData to confirm structure
  console.log("applicationReviewData:", fieldName);

  // Enable by default if data is undefined or empty
  if (!applicationReviewData || applicationReviewData.length === 0) {
    console.log(`Enabling ${fieldName} by default (data undefined or empty).`);
    return true;
  }

  // Find matching field by name
  const field = applicationReviewData.find((f) => f.fieldName === fieldName);

  // Log the field status
  console.log(`Field found for ${fieldName}:`, field);

  // Enable if field is "Active", otherwise disable
  const isEnabled = field ?  field.status === "Active"  : false;
  console.log(`isFieldEnabled(${fieldName}) returns:`, isEnabled);

  return isEnabled;
};

  const [servicesData, setServicesData] = useState([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState(() => defaultSelectedIds(MUI_X_PRODUCTS));
  const handleServiceSelection = useCallback((ids) => {
    setSelectedServiceIds((prev) => {
      const same = prev.length === ids.length && prev.every((id, index) => id === ids[index]);
      return same ? prev : ids;
    });
  }, []);
  const [selectedDSCSubServices, setSelectedDSCSubServices] = useState([]);
  const [selectedESignSubServices, setSelectedESignSubServices] = useState([]);
  const [isESignSelected, setIsESignSelected] = useState(false);

  const getAllSubService = () => {
    setLoading(true);
    SubServiceMaster.getAllServiceList()
      .then((response) => {
        setServicesData(response.data);
      })
      .catch((err) => {
        console.error("Error fetching Service list:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    getAllSubService();
  }, []);

  useEffect(() => {
    if (servicesData.length > 0) {
      const mandatoryDSCSubServices = servicesData
        .filter(service => service.serviceId.serviceTitle === "DSC" && service.isMandatory)
        .map(service => service.subServiceName);

      setSelectedDSCSubServices(mandatoryDSCSubServices);
    }
  }, [servicesData]);

  const handleESignChange = (event) => {
    const isChecked = event.target.checked;
    setIsESignSelected(isChecked);

    if (isChecked) {
      const eSignSubServices = servicesData
        .filter(service => service.serviceId.serviceTitle === "eSign")
        .map(service => service.subServiceName);

      setSelectedESignSubServices(eSignSubServices);
    } else {
      setSelectedESignSubServices([]); // Clear selection if eSign is unchecked
    }
  };

  const handleCheckboxChange = (event, subServiceName) => {
    const { checked } = event.target;

    if (checked) {
      setSelectedDSCSubServices(prevState => [...prevState, subServiceName]);
    } else {
      setSelectedDSCSubServices(prevState => prevState.filter(name => name !== subServiceName));
    }
  };

  useEffect(() => {
    if (userName) {
      console.log(userName);
      setLoading(true);
  
      ApplicationForm.getApplicationForm4ByUsername(userName)
        .then((response) => {
          console.log(response.data);
  
          // Assuming the structure of the response matches your state keys
          const {
            bankDetails,
            bankDraft,
            knownByOtherName,
            DSC,
            eSign,
            TimeStamp,
            SSL,
            userName,
          } = response.data;
  
          // Update state with API response
          setBasicDetailsFormValues((prevValues) => ({
            ...prevValues,
            bankDetails: {
              bankDetailsId:bankDetails?.bankDetailsId||'',
              bankName: bankDetails?.bankName || '',
              branch: bankDetails?.branchName	 || '',
              accountType: bankDetails?.bankAccountType	 || '',
              accountNo: bankDetails?.bankAccountNo	 || '',
              status:bankDetails?.status || '',
              created:bankDetails?.created||'',
              updated:bankDetails?.updated||'',
            },
            bankDraft: {
              bankDraftId:bankDraft?.bankDraftId||'',
              bankName: bankDraft?.bankName	 || '',
              transactionType: bankDraft?.transactionType || '',
              draftNo: bankDraft?.draftNo	 || '',
              issueDate: bankDraft?.issueDate || null,
              amount: bankDraft?.amount	 || '',
              status:bankDraft?.status || '',
              created:bankDraft?.created||'',
              updated:bankDraft?.updated||'',
            },
            DSC: DSC || false,
            eSign: eSign || false,
            TimeStamp: TimeStamp || false,
            SSL: SSL || false,
           
          }));

          const savedServices = response.data?.services || response.data?.bankDetails?.services;
          const savedIds = idsFromServiceLabels(savedServices, MUI_X_PRODUCTS);
          if (savedIds.length > 0) {
            setSelectedServiceIds(savedIds);
          }
  
          // Log updated state
          setTimeout(() => {
            console.log('Updated basicDetailsFormValues:', basicDetailsFormValues);
          }, 0);
        })
        .catch((err) => {
          console.log(err);
          // Handle error (e.g., navigate or display a message)
        })
        .finally(() => {
         // setLoading(false);
        });
    } else {
     
    }
  }, [userName]);


  useEffect(() => {
    // Check if any of the bank draft details are filled
    if (
      basicDetailsFormValues.bankDraft?.bankDraftId || 
      basicDetailsFormValues.bankDraft?.bankName || 
      basicDetailsFormValues.bankDraft?.draftNo || 
      basicDetailsFormValues.bankDraft?.amount || 
      basicDetailsFormValues.bankDraft?.issueDate
    ) {
      const newKnownByOtherName = 'yes';
      
     
      setKnownByOtherName(newKnownByOtherName);
      setSelectedOption(newKnownByOtherName)
     
      setBasicDetailsFormValues((prevState) => ({
        ...prevState,
        knownByOtherName: true,
      }));
    }
  }, [basicDetailsFormValues.bankDraft]); 
  
 
  const handleKnownByOtherNameChange = (event) => {
    const selectedValue = event.target.value;
    setSelectedOption(selectedValue);
    const newKnownByOtherName = selectedValue === 'yes';
    setKnownByOtherName(newKnownByOtherName);
    setBasicDetailsFormValues((prevState) => ({
      ...prevState,
      knownByOtherName: newKnownByOtherName,
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const namePath = name.split('.');
    setBasicDetailsFormValues((prevState) => {
      if (namePath.length === 2) {
        return {
          ...prevState,
          [namePath[0]]: {
            ...prevState[namePath[0]],
            [namePath[1]]: type === 'checkbox' ? checked : value
          }
        };
      }
      return {
        ...prevState,
        [name]: type === 'checkbox' ? checked : value,
      };
    });
  };

  const handleDateChange = (name, date) => {
    if (!dayjs(date).isValid()) {
      console.error('Invalid date:', date);
      return;
    }

    const formattedDate = dayjs(date).format('YYYY-MM-DD');
    setBasicDetailsFormValues((prevState) => ({
      ...prevState,
      bankDraft: {
        ...prevState.bankDraft,
        [name]: formattedDate,
      },
    }));
  };
  const [isLoading, setLoading] = useState(false);
  const validateForm = () => {
    const errors = {};

    // Bank Name validation
    if (!basicDetailsFormValues.bankDetails.bankName) {
      errors.bankName = errorMessages.bankName.blank;
    } 

    if (!basicDetailsFormValues.bankDetails.branch) {
      errors.branch = errorMessages.branch.blank;
    } else if (!/^[A-Za-z ]+$/.test(basicDetailsFormValues.bankDetails.branch.trim())) {
      errors.branch = 'Branch name can only contain letters and spaces.';
    } else if (basicDetailsFormValues.bankDetails.branch.trim().length < 1 || basicDetailsFormValues.bankDetails.branch.length > 30) {
      errors.branch = errorMessages.branch.length;
    }

    // Account Type validation
    if (!basicDetailsFormValues.bankDetails.accountType) {
      errors.accountType = errorMessages.accountType.blank;
    }

    // Account Number validation
    if (!basicDetailsFormValues.bankDetails.accountNo) {
      errors.accountNo = errorMessages.accountNo.blank;
    } else if (basicDetailsFormValues.bankDetails.accountNo.length < 1 || basicDetailsFormValues.bankDetails.accountNo.length > 30) {
      errors.accountNo = errorMessages.accountNo.length;
    }

    // Additional bank draft validation
    if (knownByOtherName) {
      if (!basicDetailsFormValues.bankDraft.transactionType) {
        errors.transactionType = 'Transaction Type is required';
      }
      if (!basicDetailsFormValues.bankDraft.bankName) {
        errors.bankDraftBankName = errorMessages.bankName.blank;
      }
      if (!basicDetailsFormValues.bankDraft.draftNo) {
        errors.draftNo = errorMessages.draftNo.blank;
      }
      if (!basicDetailsFormValues.bankDraft.amount) {
        errors.amount = errorMessages.amount.blank;
      }
      // if (!basicDetailsFormValues.bankDraft.issueDate) {
      //   errors.passportExpiryDate = errorMessages.passportExpiryDate.blank;
      // }
    }

    setFormErrors(errors);
    return errors;
  };
  console.log(basicDetailsFormValues)
  
    const stepKey = showBank ? 'additionalDetails' : 'ccaServices';

    const saveDetails = () => {
            const requestMethod = (basicDetailsFormValues.bankDetails.bankDetailsId || basicDetailsFormValues.bankDraft.bankDraftId) ? ApplicationForm.updateNewApplicationForm4 : ApplicationForm.addNewApplicationForm4;

            const serviceLabels = selectedServiceLabels(selectedServiceIds, MUI_X_PRODUCTS);
            const payload = {
              ...basicDetailsFormValues,
              ...serviceFlagsFromLabels(serviceLabels),
              services: serviceLabels.join(", "),
            };

            return requestMethod(payload);
    };

    useImperativeHandle(ref, () => ({
        validate: () => Object.keys(validateForm()).length === 0,
        save: saveDetails,
    }));

       const handleFormSubmit = (e) => {
        e.preventDefault();

        // Never overwrite the bank details with blanks when they have not been loaded
        if (!showBank && !basicDetailsFormValues.bankDetails.bankName) {
            showAlert({
                messageTitle: 'CCA Services',
                messageContent: 'Your bank details are not loaded yet. Please try again in a moment, or go back and save the Additional Details step.',
                confirmText: 'Ok',
            });
            return;
        }

        const errors = showBank ? validateForm() : {};
        if (Object.keys(errors).length === 0) {
            setFormErrors({});
            setLoading(true);

            saveDetails()
                    .then((response) => {

                        
                       // handleFormDataChange({ addressDetails: JSON.stringify(response.data) });

                        const { messageTitle, messageContent } = getStepSuccessAlert(
                            appTypeMasterId,
                            stepKey,
                            !!(basicDetailsFormValues.bankDetails.bankDetailsId || basicDetailsFormValues.bankDraft.bankDraftId),
                        );
                        showAlert({
                            messageTitle,
                            messageContent,
                            confirmText: 'Ok',
                            onConfirm: () => { handleNext() }
                        })
                    })
                    
                    .catch((err) => {
                        const errorAlert = getStepErrorAlert(appTypeMasterId, stepKey, err);
                        showAlert({
                            messageTitle: errorAlert.messageTitle,
                            messageContent: errorAlert.messageContent,
                            confirmText: 'Ok',
                        })
                    })
                    .finally(() => {
                        setLoading(false);
                    });
           

        } else {
            //     // Set form errors if validation fails
            setFormErrors(errors);
        }
    };
    

  //   const handleFormSubmit = (e) => {
  //     e.preventDefault();
  //             alert("next part");
  //             handleNext();    
  // };
  const handleBacks = () => {
    handleBack();
 }

  return (
    <Box {...(section === 'bank' ? { sx: { mt: 6 } } : { component: 'form', noValidate: true, onSubmit: handleFormSubmit })}>
      <Grid container spacing={2}>
        {showBank && (
        <>
        <Grid container spacing={2}>
          <Grid container>
            <Grid item>
              <Typography variant='h7' sx={{ mt: 1, mb: 1 }}><b>Bank Details<span className="req-asterisk">*</span></b></Typography>
            </Grid>
          </Grid>

          <Grid item xs={12} sm>
            <InputLabel shrink={false} htmlFor={"bankName"}>
              <Typography variant='body1'>Bank Name<span className="req-asterisk">*</span></Typography>
            </InputLabel>
            {/* <TextField
              required
              id='bankName'
              placeholder="Bank Name"
              name='bankDetails.bankName'
              fullWidth
              margin="dense"
              variant="outlined"
              value={basicDetailsFormValues.bankDetails.bankName}
              onChange={handleChange}
              size='small'
              onKeyDown={(e) => validatePattern(e, /^[A-Za-z ]+$/)}
              error={Boolean(formErrors.bankName)}
              helperText={formErrors.bankName}
              inputProps={{ maxLength: 75 }}
            /> */}


<FormControl variant="outlined" size="small" fullWidth margin="dense">
              <Select
                id="bankName"
                displayEmpty
                name="bankDetails.bankName"
                disabled={!isFieldEnabled("bankName")}
                value={basicDetailsFormValues.bankDetails.bankName}
                onChange={handleChange}
                error={Boolean(formErrors.bankName)}
              >
                <MenuItem disabled value="">
                  Bank Name
                </MenuItem>
                {bankNames.map((item, index) => (
                  <MenuItem key={index} value={item}>{item}</MenuItem>
                ))}
              </Select>
              {formErrors.bankName && <FormHelperText error>{formErrors.bankName}</FormHelperText>}
            </FormControl>
          </Grid>
          <Grid item xs={12} sm>
            <InputLabel shrink={false} htmlFor={"branch"}>
              <Typography variant='body1'>Branch<span className="req-asterisk">*</span></Typography>
            </InputLabel>
            <TextField
              required
              id='branch'
              placeholder="Branch"
              name='bankDetails.branch'
              fullWidth
              disabled={!isFieldEnabled("branchName")}
              margin="dense"
              variant="outlined"
              value={basicDetailsFormValues.bankDetails.branch}
              onChange={handleChange}
              size='small'
              error={Boolean(formErrors.branch)}
              helperText={formErrors.branch}
              inputProps={{ maxLength: 50 }}
            />
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs={12} sm>
            <InputLabel shrink={false} htmlFor={"accountType"}>
              <Typography variant='body1'>Account Type<span className="req-asterisk">*</span></Typography>
            </InputLabel>
            <FormControl variant="outlined" size="small" fullWidth margin="dense">
              <Select
                id="accountType"
                displayEmpty
                name="bankDetails.accountType"
                disabled={!isFieldEnabled("bankAccountType")}
                value={basicDetailsFormValues.bankDetails.accountType}
                onChange={handleChange}
                error={Boolean(formErrors.accountType)}
              >
                <MenuItem disabled value="">
                  Account Type
                </MenuItem>
                {AccountType.map((item, index) => (
                  <MenuItem key={index} value={item}>{item}</MenuItem>
                ))}
              </Select>
              {formErrors.accountType && <FormHelperText error>{formErrors.accountType}</FormHelperText>}
            </FormControl>
          </Grid>
          <Grid item xs={12} sm>
            <InputLabel shrink={false} htmlFor={"accountNo"}>
              <Typography variant='body1'>Account Number<span className="req-asterisk">*</span></Typography>
            </InputLabel>
            <TextField
              required
              id='accountNo'
              placeholder="Account Number"
              name='bankDetails.accountNo'
              fullWidth
              disabled={!isFieldEnabled("bankAccountNo")}
              margin="dense"
              onKeyDown={(e) => validatePattern(e, /^[0-9]+$/)}
              variant="outlined"
              value={basicDetailsFormValues.bankDetails.accountNo}
              onChange={handleChange}
              error={Boolean(formErrors.accountNo)}
              helperText={formErrors.accountNo}
              size='small'
              inputProps={{ maxLength: 18 }}
            />
          </Grid>
        </Grid>

        <Grid item xs={12}>
  <Box display="flex" alignItems="center">
    <Typography variant="body1">Have you ever used a Bank Draft?</Typography>
    <RadioGroup
      row
      value={selectedOption}
      onChange={handleKnownByOtherNameChange} // Make sure this updates `knownByOtherName`
      sx={{ ml: 2 }}
    >
      <FormControlLabel value="yes" control={<Radio />} label="Yes" />
      <FormControlLabel value="no" control={<Radio />} label="No" />
    </RadioGroup>
  </Box>
</Grid>


{knownByOtherName  && (
  <>
  <Grid container spacing={2} sx={{ mb: 1 }}>
            <Grid item xs={12} sm={6}>
              <InputLabel shrink={false} htmlFor={"transactionType"}>
                <Typography variant='body1'>Transaction Type<span className="req-asterisk">*</span></Typography>
              </InputLabel>
              <FormControl variant="outlined" size="small" fullWidth margin="dense" error={Boolean(formErrors.transactionType)}>
                <Select
                  id="transactionType"
                  displayEmpty
                  name="bankDraft.transactionType"
                  value={basicDetailsFormValues.bankDraft.transactionType || ''}
                  onChange={handleChange}
                  disabled={!isFieldEnabled("bankDraft.transactionType")}
                >
                  <MenuItem disabled value="">Transaction Type</MenuItem>
                  <MenuItem value="Demand Draft">Demand Draft</MenuItem>
                  <MenuItem value="Banker's check">Banker's check</MenuItem>
                  <MenuItem value="UTR">UTR</MenuItem>
                </Select>
                {formErrors.transactionType && <FormHelperText error>{formErrors.transactionType}</FormHelperText>}
              </FormControl>
            </Grid>
          </Grid>
  {basicDetailsFormValues.bankDraft.transactionType && (
  <>
  <Typography variant="h6" gutterBottom sx={{ mt: 1 }}>
    {basicDetailsFormValues.bankDraft.transactionType === "Banker's check"
      ? 'Cheque Details'
      : basicDetailsFormValues.bankDraft.transactionType === 'UTR'
        ? 'Payment Details'
        : 'DD Details'}
  </Typography>
  <Grid container spacing={2}>
            <Grid item xs={12} sm>
              <InputLabel shrink={false} htmlFor={"bankName"}>
                <Typography variant='body1'>Bank Name<span className="req-asterisk">*</span></Typography>
              </InputLabel>
                <FormControl variant="outlined" size="small" fullWidth margin="dense">
              <Select
                id="bankDraftBankName"
                displayEmpty
                name="bankDraft.bankName"
                value={basicDetailsFormValues.bankDraft.bankName || ''}
                onChange={handleChange}
                disabled={!isFieldEnabled("bankDraft.bankName")}
                error={Boolean(formErrors.bankDraftBankName)}
              >
                <MenuItem disabled value="">
                  Bank Name
                </MenuItem>
                {bankNames.map((item, index) => (
                  <MenuItem key={index} value={item}>{item}</MenuItem>
                ))}
              </Select>
              {formErrors.bankDraftBankName && <FormHelperText error>{formErrors.bankDraftBankName}</FormHelperText>}
            </FormControl>
            </Grid>


            <Grid item xs={12} sm>
              <InputLabel shrink={false} htmlFor={"draftNo"}>
                <Typography variant='body1'>
                  {basicDetailsFormValues.bankDraft.transactionType === "Banker's check"
                    ? 'Cheque No'
                    : basicDetailsFormValues.bankDraft.transactionType === 'UTR'
                      ? 'UTR No'
                      : 'Draft No.'}
                  <span className="req-asterisk">*</span>
                </Typography>
              </InputLabel>
              <TextField
                required
                id='draftNo'
                placeholder={
                  basicDetailsFormValues.bankDraft.transactionType === "Banker's check"
                    ? 'Cheque No'
                    : basicDetailsFormValues.bankDraft.transactionType === 'UTR'
                      ? 'UTR No'
                      : 'Draft No.'
                }
                name='bankDraft.draftNo'
                fullWidth
                margin="dense"
                variant="outlined"
                disabled={!isFieldEnabled("bankDraft.draftNo")}
                onKeyDown={(e) => validatePattern(e, basicDetailsFormValues.bankDraft.transactionType === 'UTR' ? /^[A-Za-z0-9]+$/ : /^[0-9]+$/)}
                value={basicDetailsFormValues.bankDraft.draftNo || ''}
                onChange={handleChange}
                error={Boolean(formErrors.bankDraft?.draftNo || formErrors.draftNo)}
                helperText={formErrors.bankDraft?.draftNo || formErrors.draftNo}
                size='small'   inputProps={{ maxLength: basicDetailsFormValues.bankDraft.transactionType === 'UTR' ? 30 : 10 }}/>
            </Grid>
          </Grid><Grid container spacing={2}>
              <Grid item xs={12} sm>
                <InputLabel shrink={false} htmlFor={"amount"}>
                  <Typography variant='body1'>Amount<span className="req-asterisk">*</span></Typography>
                </InputLabel>
                <TextField
                  required
                  id='amount'
                  placeholder="Amount"
                  name='bankDraft.amount'
                  fullWidth
                  disabled={!isFieldEnabled("bankDraft.amount")}
                  margin="dense"
                  variant="outlined"
                  onKeyDown={(e) => validatePattern(e, /^[0-9]+$/)}
                  value={basicDetailsFormValues.bankDraft.amount || ''}
                  onChange={handleChange}
                  error={Boolean(formErrors.amount)}
                  helperText={formErrors.amount}
                  size='small'  inputProps={{ maxLength: 6 }} />
              </Grid>

              <Grid item xs={12} sm>
                <InputLabel shrink={false} htmlFor={"issueDate"}>
                  <Typography variant='body1'>Issue Date<span className="req-asterisk">*</span></Typography>
                </InputLabel>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    id="issueDate"
                    disableFuture
                    name="bankDraft.issueDate"
                    maxDate={dayjs()}
                    disabled={!isFieldEnabled("bankDraft.issueDate")}
                    placeholder="Issue Date"
                    onChange={(date) => handleDateChange('issueDate', date)}
                    value={basicDetailsFormValues.bankDraft.issueDate ? dayjs(basicDetailsFormValues.bankDraft.issueDate) : null}
                    slotProps={{
                      textField: {
                        size: 'small',
                        fullWidth: true,
                        placeholder: "Issue Date",
                        error: Boolean(formErrors.bankDraft?.issueDate),
                        helperText: formErrors.bankDraft?.issueDate || ''
                      }
                    }}
                    sx={{ mt: 1 }} />
                </LocalizationProvider>
              </Grid>
            </Grid>
            </>
  )}
            </>
)}


        </>
        )}

{showServices && (
  <Grid item xs={12}>
    {!showBank && <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>Please select the service:</Typography>}
    <CheckboxTreeView selectedIds={selectedServiceIds} onSelectionChange={handleServiceSelection} />
  </Grid>
)}

      </Grid>

      {section !== 'bank' && (
      <>
      <Box sx={{ display: 'flex', justifyContent:'space-between', mt: 3 ,ml:1}}>
            <Button
                                        onClick={handleBacks}
                                        sx={{ mr: 1 }}
                                        variant="contained"
                                        color="primary"
                                    >
                                        Back
                                    </Button>
            <Button
            type="submit"
                                        variant="contained"
                                        color="primary"
                                      
                                    >
                                        Save & Next
                                    </Button>

</Box>
<Grid item xs={12}>
    <InputLabel shrink={false}>
        <Typography variant='body1'>
            Note: <span className="req-asterisk">*</span> marked field are mandatory to be filled
        </Typography>
       
    </InputLabel>
</Grid>
      </>
      )}
    </Box>
  );
});

export default AdditionalDetails;
