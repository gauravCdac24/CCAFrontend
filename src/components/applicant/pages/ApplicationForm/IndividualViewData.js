import React, { useEffect, useState } from 'react';
import { Typography, Button, Box, Grid, RadioGroup, Radio, FormControlLabel, TableCell,Table, TableBody, TableContainer, TableHead, TableRow, IconButton, Link } from '@mui/material';
import ApplicationForm from '../../../../service/NewLicenseService/ApplicationForm';
import DownloadIcon from '@mui/icons-material/Download';
import CityService from '../../../../service/AdminService/CityService';
import CountryService from '../../../../service/AdminService/CountryService';
import StateService from '../../../../service/AdminService/StateService';
import showAlert from '../../../global/common/MessageBox/AlertService';
import { getLatestApplicationDoc, keepLatestDocumentPerTitle, openApplicationDocument } from '../../../global/util/viewApplicationDocument';

const IndividualViewData = ({userName}) => {
   
  const [states, setStates] = useState([]);
    const [countries, setCountries] = useState([]);
    const [cities, setCities] = useState([]);
    const [isLoading, setLoading] = useState(false);
    const [basicDetailsFormValues, setBasicDetailsFormValues] = useState({})
    // get first application form by userName
    useEffect(() => {
      if (userName) {
          setLoading(true);
          ApplicationForm.getApplicationFormByUsername(userName)
              .then((response) => {
                  
                      setBasicDetailsFormValues(response.data); // Set the parsed or direct object
                  
              })
              .catch((error) => {
                  console.error("Error fetching application form:", error);
              })
              .finally(() => {
                  setLoading(false);
              });
      }
  }, [userName]);
  
console.log(basicDetailsFormValues)
const [basicDetailsFormValues2, setBasicDetailsFormValues2] = useState({ residentialAddress: {},
  officialAddress: {}})
  // get second application form by userName
  useEffect(() => {
    if (userName) {
        console.log(userName);
        setLoading(true);

        ApplicationForm.getApplicationForm2ByUsername(userName)
            .then((response) => {
                console.log(response.data);

                const { indivAddressDTO } = response.data;

                // Assuming indivAddressDTO has residential and official addresses
                const residentialAddress = indivAddressDTO?.residential || {};
                const officialAddress = {
                    ...(indivAddressDTO?.official || {}),
                    officeName: indivAddressDTO?.official?.officeName || '',
                };

                // Set state with both residential and official addresses
                setBasicDetailsFormValues2({
                    ...response.data, // Include other relevant data if needed
                    residentialAddress, // Set residential address
                    officialAddress // Set official address
                });
            })
            .catch((err) => {
                console.error(err);
                // Handle error (e.g., navigate or display a message)
            })
            .finally(() => {
                setLoading(false); // Ensure loading state is set to false
            });
    } else {
        // Handle the case where `userName` is not available
        // Example: navigate('/admin/state', { replace: true });
    }
}, [userName]);
console.log(basicDetailsFormValues2)

const [basicDetailsFormValues3, setBasicDetailsFormValues3] = useState({indivAdditionalDetails:{},
  applicationDocument:[]
})
 // get third application form by userName
 useEffect(() => {
  if (userName) {
      setLoading(true);
      ApplicationForm.getApplicationForm3ByUsername(userName)
          .then((response) => {
              console.log(response.data);
              const { indivAdditionalDetails, applicationDocument } = response.data;

              

              // Set the state with the extracted data
              setBasicDetailsFormValues3({
                  indivAdditionalDetails,
                  applicationDocument,
              });
          })
          .catch((err) => {
              console.error(err);
              // Handle error (optional)
          })
          .finally(() => {
              setLoading(false);
          });
  }
}, [userName]);

useEffect(() => {
  StateService.getAllStateList().then(data => {
      setStates(data.data);
  }).catch(error => {
      console.error("Error fetching states:", error);
  });
}, []);

useEffect(() => {
  CountryService.getAllCountryList().then(data => {
      setCountries(data.data);
  }).catch(error => {
      console.error("Error fetching countries:", error);
  });
}, []);

useEffect(() => {
  CityService.getAllCityList().then(data => {
      setCities(data.data);
  }).catch(error => {
      console.error("Error fetching cities:", error);
  });
}, []);




const getCountryNameById = (id) => {
  const country = countries.find(c => c.countryId === parseInt(id));
  return country ? country.countryName : 'Unknown';
};

const getStateNameById = (id) => {
  
  const state = states.find(s => s.stateId === parseInt(id));
  return state ? state.stateName : 'Unknown';
};

const getCityNameById = (id) => {
  const city = cities.find(c => c.cityId === parseInt(id));
  return city ? city.cityName : 'Unknown';
};

const formatDate = (dateString) => {
  if (!dateString) return ''; // Handle cases where dateString is null or undefined

  const date = new Date(dateString);
  
  // Ensure the date is valid
  if (isNaN(date.getTime())) return ''; // Invalid date

  const day = String(date.getDate()).padStart(2, '0'); // Get day and pad with zero if needed
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Get month and pad with zero
  const year = date.getFullYear(); // Get year

  return `${day}/${month}/${year}`; // Format as dd/mm/yyyy
};
 // get Fourth application form by userName
 const [bankDetails, setBankDetails] = useState(null);
  const [bankDraft, setBankDraft] = useState(null);

  useEffect(() => {
    if (userName) {
      setLoading(true);

      ApplicationForm.getApplicationForm4ByUsername(userName)
        .then((response) => {
          console.log(response.data);

          const {
            bankDetails: responseBankDetails,
            bankDraft: responseBankDraft,
          } = response.data;

          // Set bank details and bank draft in state
          setBankDetails(responseBankDetails);
          setBankDraft(responseBankDraft);
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [userName]);

// get Fifth application form by userName
const [mappedLocations, setMappedLocations] = useState([]);
useEffect(() => {
  if (userName) {
      console.log(userName);
      setLoading(true);

      ApplicationForm.getApplicationForm5ByUsername(userName)
          .then((response) => {
              console.log(response.data);

              const formData = response.data;

              // Extract and map addressDTOList
              const addressDTOList = formData.addressDTOList || [];
              const locationMap = formData.LocationMap || [];

              // Map locationMap and find matching addressDTOList based on addressId
              const mappedLocations = locationMap
                  .map((location) => {
                      const matchingAddress = addressDTOList.find(
                          (address) => address.addressId === location.addressId
                      );

                      // Only return location if a matchingAddress is found
                      if (matchingAddress) {
                          return {
                              ...location,
                              matchingAddress,
                          };
                      }
                      return null; // Return null for locations without matching address
                  })
                  .filter((location) => location !== null); // Filter out locations that don't have a matching address

              // Set the mapped locations in state
              setMappedLocations(mappedLocations);
          })
          .catch((err) => {
              console.log(err);
              // Handle error (e.g., navigate or display a message)
          })
          .finally(() => {
              setLoading(false);
          });
  }
}, [userName]);


const [documents, setDocuments] = useState([]);
    useEffect(() => {
        if (userName) {
            setLoading(true);
            ApplicationForm.getApplicationForm6ByUsername(userName)
                .then((response) => {
                    console.log(response.data);
                    const documents = keepLatestDocumentPerTitle(response.data.documents);
                    setDocuments(documents);
                })
                .catch((err) => {
                    console.error(err);
                    // Handle error
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [userName]);

const handleDownloads = async (appDocId, documentTitle, event) => {
  try {
      await openApplicationDocument(
        (id) => ApplicationForm.viewFile(id),
        appDocId,
        documentTitle,
        event
      );
  } catch (error) {
      console.error('Error viewing file:', error);
      showAlert({
        messageTitle: 'Error',
        messageContent: 'Unable to open the document. Please try again.',
        confirmText: 'OK',
      });
  }
};


// get Sixth application form by userName
const [cpsDocument, setCpsDocument] = useState(null);

    useEffect(() => {
        if (userName) {
            setLoading(true);
            ApplicationForm.getApplicationForm6ByUsername(userName)
                .then((response) => {
                    console.log(response.data);
                    const documents = response.data.documents;

                    // Filter for CPSDocument
                    const cpsDoc = documents.find(doc => doc.documentTitle === "CPSDocument");
                    setCpsDocument(cpsDoc);  // Set the CPSDocument if found
                })
                .catch((err) => {
                    console.error(err);
                    // Handle error
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [userName]);

if (!basicDetailsFormValues || Object.keys(basicDetailsFormValues).length === 0) {
  return <Typography>No data available</Typography>;
}

// const handleViewDocument = async (appDocId,documentTitle) => {
//   try {
//       const response = await ApplicationForm.viewFile(appDocId);
//       console.log(response.data);
//       const blob = new Blob([response.data], { type: response.headers['content-type'] });

//       // Create a link element
//       const link = document.createElement('a');
//       link.href = window.URL.createObjectURL(blob);

//       // Extract the filename from the Content-Disposition header
//       const contentDisposition = response.headers['content-disposition'];

//       console.log(JSON.stringify(contentDisposition))

//       const filename = documentTitle;

//       link.setAttribute('download', filename);
//       document.body.appendChild(link);
//       link.click();
//       link.parentNode.removeChild(link);
//   } catch (error) {
//       console.error('Error fetching document:', error);
//   }
// };


const handleDownload = async (appDocId, documentTitle, event) => {
  try {
      await openApplicationDocument(
        (id) => ApplicationForm.viewFile(id),
        appDocId,
        documentTitle,
        event
      );
  } catch (error) {
      console.error('Error viewing file:', error);
      showAlert({
        messageTitle: 'Error',
        messageContent: 'Unable to open the document. Please try again.',
        confirmText: 'OK',
      });
  }
};

const renderSingleDocView = (docs, title, hasRelatedData = true) => {
  if (!hasRelatedData) {
    return null;
  }
  const doc = getLatestApplicationDoc(docs, title);
  if (!doc?.appDocId) {
    return null;
  }
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'center', ml: 1 }}
      data-app-doc-id={doc.appDocId}
      data-doc-title={doc.documentTitle || title}
    >
      <Link
        component="button"
        type="button"
        data-print-hide
        onClick={(e) => handleDownload(doc.appDocId, doc.documentTitle, e)}
        sx={{ color: 'red', cursor: 'pointer', textDecoration: 'underline', border: 0, background: 'none', p: 0, font: 'inherit' }}
      >
        View
      </Link>
    </Box>
  );
};




    const getEmailAddresses = (emailIdArray) => {
        if (Array.isArray(emailIdArray) && emailIdArray.length > 0) {
          return emailIdArray.map(item => item.email).join(', ');
        }
        return 'No emails provided';
      };

  const form3Details = basicDetailsFormValues3?.indivAdditionalDetails || {};
  const form3Docs = Array.isArray(basicDetailsFormValues3?.applicationDocument)
    ? basicDetailsFormValues3.applicationDocument
    : [];
  return (
        <Box sx={{ width: '100%' }} data-print-root="application-preview">

<Typography variant="h4" >Form for Application for Grant of Licence to be a Certifying Authority</Typography>
<Box>
  <Typography variant="h4" color="primary.tabletext">
    For Individual
  </Typography>
  <Box sx={{ borderBottom: 2, borderColor: 'tablecolor.border', width: '18%', marginTop: '1px' }} />
</Box>

  <Grid item sm={12}>
    <Typography variant="h6">1. Full Name<span className="req-asterisk">*</span>:</Typography>
  </Grid>

  {/* <Grid item sm={6}>
    <Typography variant="body1">Salutation:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues.application.salutation1}`}</Typography>
  </Grid> */}

<Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Last Name/Surname:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues.application.lastName1}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">First Name:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues.application.firstName1}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Middle Name:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues.application.middleName1}`}</Typography>
  </Grid>
</Grid>



         
             <Typography variant="h6" >2.  Have you ever been known by any other name? If Yes:</Typography>
             <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Last Name/Surname:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues.application.lastName2}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">First Name:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues.application.firstName2}`}</Typography>
  </Grid>
</Grid>
<Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Middle Name:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues.application.middleName2}`}</Typography>
  </Grid>
</Grid>



<Typography variant="h6">3. Address:</Typography>
<Typography variant="h6">A. Residential Address<span className="req-asterisk">*</span>:</Typography>
  
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Flat/Door/Block No:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.residentialAddress.blockNo}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Name Of Premises/Building/Village:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.residentialAddress.village}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Road/Street/Lane/Post Office:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.residentialAddress.postOffice}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Area/Locality/Taluka/Subdivision:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.residentialAddress.subDivision}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Town/City/District:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${getCityNameById(basicDetailsFormValues2.residentialAddress.city)}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">State/Union Territory:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${getStateNameById(basicDetailsFormValues2.residentialAddress.state)}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Pin:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.residentialAddress.pin}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Telephone No:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.residentialAddress.telephoneNo}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Fax:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.residentialAddress.fax}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Mobile Phone No:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.residentialAddress.mobile}`}</Typography>
  </Grid>
  </Grid>
  
  
    <Typography variant="h6">B. Office Address<span className="req-asterisk">*</span>:</Typography>

    <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Name of Office:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.officialAddress.officeName || 'N/A'}`}</Typography>
  </Grid>
  </Grid>
  
    <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Flat/Door/Block No:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.officialAddress.blockNo}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Name Of Premises/Building/Village:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.officialAddress.village}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Road/Street/Lane/Post Office:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.officialAddress.postOffice}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Area/Locality/Taluka/Subdivision:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.officialAddress.subDivision}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Town/City/District:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${getCityNameById(basicDetailsFormValues2.officialAddress.city)}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">State/Union Territory:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${getStateNameById(basicDetailsFormValues2.officialAddress.state)}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Pin:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.officialAddress.pin}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Telephone No:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.officialAddress.telephoneNo}`}</Typography>
  </Grid>
  </Grid>
  <Grid container spacing={2} sx={{ ml: 1 }}>
  <Grid item sm={6}>
    <Typography variant="body1">Fax:</Typography>
  </Grid>
  <Grid item sm={6}>
    <Typography variant="body1">{`${basicDetailsFormValues2.officialAddress.fax|| 'N/A'}`}</Typography>
  </Grid>
</Grid>
            {/* Title */}
            
  {/* Title */}
 
  <Grid container spacing={2} sx={{ alignItems: 'center' }}>
  {/* Title */}
  <Grid item sm={6}>
    <Typography variant="h6">
      4. Address for Communication<span className="req-asterisk">*</span>:
    </Typography>
  </Grid>

  {/* Radio Buttons */}
  <Grid item sm={6}>
    <RadioGroup
      row
      value={basicDetailsFormValues2.communicationAddress}
      sx={{ alignItems: 'center' }}
    >
      <FormControlLabel
        value="Residential"
        control={
          <Radio
            checked={basicDetailsFormValues2.communicationAddress === 'Residential'}
          />
        }
        label={
          <span>
            Residential {basicDetailsFormValues2.communicationAddress === 'Residential' && <span>✓</span>}
          </span>
        }
      />
      <FormControlLabel
        value="Official"
        control={
          <Radio
            checked={basicDetailsFormValues2.communicationAddress === 'Official'}
          />
        }
        label={
          <span>
            Office {basicDetailsFormValues2.communicationAddress === 'Official' && <span>✓</span>}
          </span>
        }
      />
    </RadioGroup>
  </Grid>
</Grid>



  <Typography variant="h6">5. Father's Name<span className="req-asterisk">*</span>:</Typography>

  {/* Salutation */}
  {/* <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
      <Typography variant="body1">Salutation:</Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
        {`${basicDetailsFormValues.application.fsalutation}`}
      </Typography>
    </Grid>
</Grid> */}
<Grid container spacing={2} sx={{ ml: 1 }}>
    {/* Last Name/Surname */}
    <Grid item sm={6}>
      <Typography variant="body1">Last Name/Surname:</Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
        {`${basicDetailsFormValues.application.flastName}`}
      </Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    {/* First Name */}
    <Grid item sm={6}>
      <Typography variant="body1">First Name:</Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
        {`${basicDetailsFormValues.application.ffirstName}`}
      </Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    {/* Middle Name */}
    <Grid item sm={6}>
      <Typography variant="body1">Middle Name:</Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
        {`${basicDetailsFormValues.application.fmiddleName}`}
      </Typography>
    </Grid>
  </Grid>


  <Grid container spacing={2} alignItems="center">
    {/* Title */}
    <Grid item sm={6}>
      <Typography variant="h6" sx={{ display: 'inline' }}>
        6. Sex<span className="req-asterisk">*</span> (For Individual Applicant only):
      </Typography>
    </Grid>

    {/* Radio Buttons */}
    <Grid item sm={6}>
      <RadioGroup
        row
        value={basicDetailsFormValues.application.gender}
        sx={{ display: 'flex', alignItems: 'center' }}
      >
        <FormControlLabel
          value="Male"
          control={
            <Radio checked={basicDetailsFormValues.application.gender === 'Male'} />
          }
          label={
            <span>
              Male {basicDetailsFormValues.application.gender === 'Male' && <span>✓</span>}
            </span>
          }
        />
        <FormControlLabel
          value="Female"
          control={
            <Radio checked={basicDetailsFormValues.application.gender === 'Female'} />
          }
          label={
            <span>
              Female {basicDetailsFormValues.application.gender === 'Female' && <span>✓</span>}
            </span>
          }
        />
      </RadioGroup>
    </Grid>
  </Grid>


  
  <Grid container alignItems="center">
    {/* Title */}
    <Grid item sm={6}>
      <Typography variant="h6" sx={{ display: 'inline' }}>
        7. Date of Birth (dd/mm/yyyy)<span className="req-asterisk">*</span>:
      </Typography>
    </Grid>

    {/* Formatted Date */}
    <Grid item sm={6}>
      <Typography variant="body1" sx={{ display: 'inline', marginLeft: '8px' }}>
        {formatDate(basicDetailsFormValues.application.dob)}
      </Typography>
    </Grid>
  </Grid>


 
  <Grid container alignItems="center">
    {/* Title */}
    <Grid item sm={6}>
      <Typography variant="h6" sx={{ display: 'inline' }}>
        8. Nationality<span className="req-asterisk">*</span>:
      </Typography>
    </Grid>

    {/* Nationality */}
    <Grid item sm={6}>
      <Typography variant="body1" sx={{ display: 'inline', marginLeft: '8px' }}>
        {`${basicDetailsFormValues.application.nationality}`}
      </Typography>
    </Grid>
  </Grid>


 

    {/* Title */}
      <Typography variant="h6">
        9. Credit Card Details:
      </Typography>

    {(() => {
      const credit = basicDetailsFormValues3?.indivAdditionalDetails || {};
      const creditType = credit.creditCardType || credit.creditcardtype || '';
      const creditNo = credit.creditCardNo || credit.creditcardNo || '';
      const creditIssuedBy = credit.creditCardIssuedBy || credit.issuedBy || '';
      const hasCredit =
        Boolean(String(creditType).trim()) ||
        Boolean(String(creditNo).trim()) ||
        Boolean(String(creditIssuedBy).trim());
      if (!hasCredit) {
        return (
          <Typography variant="body1" sx={{ ml: 1, mb: 1, fontStyle: 'italic', color: 'text.secondary' }}>
            Not provided
          </Typography>
        );
      }
      return (
        <>
          <Grid container spacing={2} alignItems="center" sx={{ ml: 1 }}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body1" sx={{ display: 'inline' }}>
                Credit Card Type:
              </Typography>
              <Typography variant="body1" component="span" sx={{ ml: 1, fontWeight: 600 }}>
                {creditType}
              </Typography>
            </Grid>
          </Grid>
          <Grid container spacing={2} alignItems="center" sx={{ ml: 1 }}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body1" sx={{ display: 'inline' }}>
                Credit Card No.:
              </Typography>
              <Typography variant="body1" component="span" sx={{ ml: 1, fontWeight: 600 }}>
                {creditNo}
              </Typography>
            </Grid>
          </Grid>
          <Grid container spacing={2} alignItems="center" sx={{ ml: 1 }}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body1" sx={{ display: 'inline' }}>
                Issued By:
              </Typography>
              <Typography variant="body1" component="span" sx={{ ml: 1, fontWeight: 600 }}>
                {creditIssuedBy}
              </Typography>
            </Grid>
          </Grid>
        </>
      );
    })()}




 
  <Grid container spacing={2} alignItems="center">
    {/* Title */}
    <Grid item sm={6}>
      <Typography variant="h6" sx={{ display: 'inline' }}>
        10. E-mail Address:
      </Typography>
    </Grid>

    {/* Email Addresses */}
    <Grid item sm={6}>
      {basicDetailsFormValues.emails.map((doc, index) => (
        <Typography key={index} variant="body1" sx={{ display: 'inline' ,marginLeft: '8px' }}>
          {`${index + 1}) ${doc.emailId}`}
        </Typography>
      ))}
    </Grid>
  </Grid>



  <Grid container spacing={2} alignItems="center">
    {/* Title */}
    <Grid item sm={6}>
      <Typography variant="h6" sx={{ display: 'inline' }}>
        11. Web URL address:
      </Typography>
    </Grid>

    {/* Web URL Address */}
    <Grid item sm={6}>
      <Typography variant="body1" sx={{ display: 'inline', marginLeft: '8px' }}>
        {basicDetailsFormValues3?.indivAdditionalDetails?.personalWebPage
          || basicDetailsFormValues3?.indivAdditionalDetails?.webURL
          || '—'}
      </Typography>
    </Grid>
  </Grid>




  <Box sx={{ margin: '20px 0' }}>
  <Typography variant="h6">
    12. Passport Details:
  </Typography>

  <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
      <Typography variant="body1">
        Passport No.: 
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
       {`${form3Details.passportNo || ''}`}
      </Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
      <Typography variant="body1">
        Passport Issuing Authority: 
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
     {`${form3Details.passportIssuingAuthority || ''}`}
      </Typography>
    </Grid>
</Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
      <Typography variant="body1">
        Passport Expiry Date (dd/mm/yyyy):
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
          {formatDate(form3Details.passportExpiryDate)}
      </Typography>
    </Grid>
    </Grid>

    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1" sx={{ display: 'inline' }}>
          Passport Document:
        </Typography>
    </Grid>
    <Grid item sm={6}>
      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
        {renderSingleDocView(form3Docs, 'passportDocument', Boolean(form3Details.passportNo))}
      </Box>
    </Grid>
  </Grid>
</Box>

  <Box sx={{ margin: '20px 0' }}>
  <Typography variant="h6">
    13. Voter&apos;s Identity Details:
  </Typography>

  <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
      <Typography variant="body1">
        Voter&apos;s Identity Card No.:
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
       {`${form3Details.voterId || ''}`}
      </Typography>
    </Grid>
  </Grid>

  <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1" sx={{ display: 'inline' }}>
          ID Card Document:
        </Typography>
    </Grid>
    <Grid item sm={6}>
      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
        {renderSingleDocView(
          form3Docs,
          ['idCardDocument', 'IdCardDocument', 'voterDocument'],
          Boolean(form3Details.voterId || form3Details.voterIdNo)
        )}
      </Box>
    </Grid>
  </Grid>
</Box>

  <Box sx={{ margin: '20px 0' }}>
  <Typography variant="h6">
    14. Pan Card Details:
  </Typography>

  <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
      <Typography variant="body1">
        Pan Card No.: 
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
  {`${form3Details.pan || ''}`}
      </Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1" sx={{ display: 'inline' }}>
          Pan Card Document:
        </Typography>
    </Grid>
    <Grid item sm={6}>
        {renderSingleDocView(form3Docs, ['panCardDocument', 'panDocument'], Boolean(form3Details.pan))}
    </Grid>
  </Grid>
</Box>



  <Typography variant="h6">
    15. ISP Details:
  </Typography>

  <Grid container spacing={2} sx={{ ml: 1 }}>
    {/* ISP Name */}
    <Grid item sm={6}>
      <Typography variant="body1">
        ISP Name<span className="req-asterisk">*</span>:
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
         {`${basicDetailsFormValues3.indivAdditionalDetails.ispName}`}
      </Typography>
    </Grid>
    </Grid>
    {/* ISP Website Address */}
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
      <Typography variant="body1">
        ISP's Website Address: 
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
      {`${basicDetailsFormValues3.indivAdditionalDetails.ispWebsite}`}
      </Typography>
    </Grid>
    </Grid>
    {/* ISP Username */}
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
      <Typography variant="body1">
        Your User Name at ISP: 
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
        {`${basicDetailsFormValues3.indivAdditionalDetails.ispUsername}`}
      </Typography>
    </Grid>
  </Grid>



 
 
      <Typography variant="h6">
        16. Personal Web page URL address:
      </Typography>
    
      <Grid container spacing={2} sx={{ml:1}}>
      <Grid item sm={6}>
      <Typography variant="body1">
        Personal Web page URL address: 
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
        {`${basicDetailsFormValues3.indivAdditionalDetails.personalWebPage}`}
      </Typography>
    </Grid>
  </Grid>


  
      <Typography variant="h6">
        17. Capital in the business or profession <span className="req-asterisk">*</span>Rs:
      </Typography>
    
      <Grid container spacing={2} sx={{ml:1}}>
      <Grid item sm={6}>
      <Typography variant="body1">
        Capital in the business or profession <span className="req-asterisk">*</span>Rs.: 
      </Typography>
    </Grid>
    <Grid item sm={6}>
      <Typography variant="body1">
         {`${basicDetailsFormValues3.indivAdditionalDetails.indivCapital}`}
      </Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ml:1}}>
    <Grid item sm={6}>
      <Typography variant="body1" style={{ display: 'inline' }}>
        Capital Document:
      </Typography>
      
    </Grid>
    <Grid item sm={6}>
      {renderSingleDocView(
        basicDetailsFormValues3.applicationDocument,
        'capitalDocument',
        Boolean(form3Details.indivCapital)
      )}
    </Grid>
  </Grid>




            <Box sx={{ width: '100%' }}>
      {/* Bank Details Section */}
      <Typography variant="h6" style={{ marginTop: '10px' }}>
        18. Bank Details
      </Typography>
      <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1">Bank Name<span className="req-asterisk">*</span>:</Typography>
    </Grid>
    <Grid item sm={6}>
        <Typography variant="body1">{bankDetails?.bankName || 'N/A'}</Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1">Branch<span className="req-asterisk">*</span>:</Typography>
    </Grid>
    <Grid item sm={6}>
        <Typography variant="body1">{bankDetails?.branchName || 'N/A'}</Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1">Bank Account No.<span className="req-asterisk">*</span>:</Typography>
    </Grid>
    <Grid item sm={6}>
        <Typography variant="body1">{bankDetails?.bankAccountNo || 'N/A'}</Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1">Type of Bank Account<span className="req-asterisk">*</span>:</Typography>
    </Grid>
    <Grid item sm={6}>
        <Typography variant="body1">{bankDetails?.bankAccountType || 'N/A'}</Typography>
    </Grid>
</Grid>


      {/* Bank Draft Section */}
      <Typography variant="h6" style={{ marginTop: '10px' }}>
        19. Whether bank draft/pay order for licence fee enclosed: {bankDraft ? 'Y' : 'N'}
      </Typography>

      <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1">Name of Bank:</Typography>
    </Grid>
    <Grid item sm={6}>
        <Typography variant="body1">{bankDraft?.bankName || 'N/A'}</Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1">Draft/Pay Order No.:</Typography>
    </Grid>
    <Grid item sm={6}>
        <Typography variant="body1">{bankDraft?.draftNumber || 'N/A'}</Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1">Date of Issue:</Typography>
    </Grid>
    <Grid item sm={6}>
        <Typography variant="body1">{bankDraft?.issueDate || 'N/A'}</Typography>
    </Grid>
    </Grid>
    <Grid container spacing={2} sx={{ ml: 1 }}>
    <Grid item sm={6}>
        <Typography variant="body1">Amount:</Typography>
    </Grid>
    <Grid item sm={6}>
        <Typography variant="body1">{bankDraft?.amount || 'N/A'}</Typography>
    </Grid>
</Grid>
    </Box>
    <Box>
    <Typography variant="h6" gutterBottom style={{ marginTop: '10px' }}>
            20.  Location of facility in India for generation of Digital Signature Certificate <span className="req-asterisk">*</span>
          </Typography>
    <TableContainer>
    <Table>
      <TableHead>
        <TableRow sx={{ backgroundColor: "tablecolor.main", color: "tablecolor.text" }}>
          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold' }}>Location Type</TableCell>
          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold' }}>Block No</TableCell>
          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold' }}>Village</TableCell>
          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold' }}>Post Office</TableCell>
          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold' }}>Subdivision</TableCell>
          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold' }}>Country</TableCell>
          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold' }}>State</TableCell>
          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold' }}>City</TableCell>
          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold' }}>PinCode</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {mappedLocations && mappedLocations.length > 0 ? (
          mappedLocations.map((location, index) => (
            <TableRow key={index}>
              <TableCell sx={{ border: 0.5, borderColor: 'grey.500' }}>{location.locationName}</TableCell>
              <TableCell sx={{ border: 0.5, borderColor: 'grey.500' }}>{location.matchingAddress.blockNo || '-'}</TableCell>
              <TableCell sx={{ border: 0.5, borderColor: 'grey.500' }}>{location.matchingAddress.village || '-'}</TableCell>
              <TableCell sx={{ border: 0.5, borderColor: 'grey.500' }}>{location.matchingAddress.postOffice || '-'}</TableCell>
              <TableCell sx={{ border: 0.5, borderColor: 'grey.500' }}>{location.matchingAddress.subDivision || '-'}</TableCell>
              <TableCell sx={{ border: 0.5, borderColor: 'grey.500' }}>{getCountryNameById(location.matchingAddress.country || '-')}</TableCell>
              <TableCell sx={{ border: 0.5, borderColor: 'grey.500' }}>{getStateNameById(location.matchingAddress.state || '-')}</TableCell>
              <TableCell sx={{ border: 0.5, borderColor: 'grey.500' }}>{getCityNameById(location.matchingAddress.city || '-')}</TableCell>
              <TableCell sx={{ border: 0.5, borderColor: 'grey.500' }}>{location.matchingAddress.pin || '-'}</TableCell>
             
              
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={10} sx={{ textAlign: 'center' }}>No data available</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  </TableContainer>
  </Box>
 

<Box>
<Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}style={{ marginTop: '10px' }}>
    21. Whether Certification Practice Statement is enclosed * : {cpsDocument ? 'Y' : 'N'}
    
    {/* Adding a Box to contain the link */}
    {cpsDocument && (
        <Box
          sx={{ display: 'flex', alignItems: 'center', ml: 2 }}
          data-app-doc-id={cpsDocument.appDocId}
          data-doc-title={cpsDocument.documentTitle || 'CPSDocument'}
        >
            <Link
                component="button"
                type="button"
                data-print-hide
                onClick={(e) => handleDownload(cpsDocument.appDocId, cpsDocument.documentTitle, e)}
                sx={{ color: 'red', cursor: 'pointer', textDecoration: 'underline', border: 0, background: 'none', p: 0, font: 'inherit' }}
            >
                view
            </Link>
        </Box>
    )}
</Typography>
 
</Box>

<Box sx={{ marginTop: '20px' }}>
  <Grid container direction="column" spacing={2}>
    {/* Static Label for Additional Documents */}
    <Grid item xs={12}>
      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
       22. Document<span className="req-asterisk">*</span>:
      </Typography>
    </Grid>

    {/* Only render if documents is an array */}
    {Array.isArray(documents) && documents.length > 0 ? (
      documents.map((cpsDocument,index) => (
        <Grid
          container
          alignItems="center"
          spacing={2}
          key={cpsDocument.appDocId}
          data-app-doc-id={cpsDocument.documentTitle !== 'CPSDocument' ? cpsDocument.appDocId : undefined}
          data-doc-title={cpsDocument.documentTitle !== 'CPSDocument' ? cpsDocument.documentTitle : undefined}
        >
          {/* Conditionally render the document title */}
          {cpsDocument.documentTitle !== 'CPSDocument' && (
            <Grid item sm={4} xs={12} sx={{ml:4}}>
              <Typography variant="body1">
               {index}. {cpsDocument.documentTitle}
              </Typography>
            </Grid>
          )}

          <Grid item sm={4} xs={12}>
            {cpsDocument.documentTitle !== 'CPSDocument' && cpsDocument && (
              <Box sx={{ display: 'flex', ml: 4 }}>
                {/* Conditionally render the "View" link if the document title is not "CPSDocument" */}
                <Link
                  component="button"
                  type="button"
                  data-print-hide
                  onClick={(e) => handleDownloads(cpsDocument.appDocId, cpsDocument.documentTitle, e)}
                  sx={{
                    color: 'red',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    marginRight: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    border: 0,
                    background: 'none',
                    p: 0,
                    font: 'inherit',
                  }}
                >
                  View
                </Link>
              </Box>
            )}
          </Grid>
        </Grid>
      ))
    ) : (
      <Typography>No documents available.</Typography> // Fallback message if documents is empty
    )}
  </Grid>
</Box>



          <Typography variant="body1" gutterBottom >
            <b>Undertakings:</b>
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Box>
                <Typography variant="body1">
                  { "Whoever makes any misrepresentation to, or suppresses any material fact from the Controller or the Certifying Authority for obtaining any licence or Electronic Signature Certificate, as the case may be, shall be punished with imprisonment for a term which may extend to two years, or with fine which may extend to one lakh rupees, or with both."}
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Box>
                <Typography variant="h6">
                {/*<b>Note:</b> All documents that you have uploaded must be submitted in physical copy along with application form.*/}
                <b>Note:</b> <br /> 1. Application will proceed once the payment will be verified by CCA. <br />
                2. Online Submitted application must be submitted physical to CCA office.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>

  );
};

export default IndividualViewData;
