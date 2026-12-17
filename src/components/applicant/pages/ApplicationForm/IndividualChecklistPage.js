import React, { useState } from 'react';
import { Box, Checkbox, FormControlLabel, Typography, Button, Paper, Grid } from '@mui/material';

const IndividualChecklistPage = ({ handleNext, handleBack }) => {
  const checklistItems = [
    'Upload a valid identity proof',
    'Fill in personal details accurately',
    'Upload a valid credit details',
    'Fill in ISP details',
    'Upload the Business Capital Proof',
    'Upload the CPS Document',

  ];

  const [checkedItems, setCheckedItems] = useState(Array(checklistItems.length).fill(false));

  const handleBacks = () => {
        handleBack();
    }
    const handleNexts = () => {
        handleNext();
    }

  const handleCheck = (index) => {
    const updated = [...checkedItems];
    updated[index] = !updated[index];
    setCheckedItems(updated);
  };

  const allChecked = checkedItems.every(Boolean);

  return (
    <Box>
      <Box className="form-check-list" sx={{ display: 'grid', gap: 1.5 }}>
        {checklistItems.map((item, index) => (
          <FormControlLabel
            key={index}
            control={
              <Checkbox
                checked={checkedItems[index]}
                onChange={() => handleCheck(index)}
                color="primary"
              />
            }
            label={item}
          />
        ))}
      </Box>
      <Box className="form-footer" sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button sx={{ mr: 1 }}
                    variant="contained"
                    color="primary"  onClick={handleBacks}>Back</Button>
        <Button variant="contained" disabled={!allChecked} onClick={handleNexts}>
          Next
        </Button>
      </Box>
    </Box>
  );
};

export default IndividualChecklistPage;
