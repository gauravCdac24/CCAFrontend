import { useState, useEffect} from "react";

//Mui Icons
import RegisteredUserIcon from '@mui/icons-material/AccountCircle';
import VerifiedUserIcon from '@mui/icons-material/Person';
import DSCIssuedIcon from '@mui/icons-material/CollectionsBookmark';
import EsignIssuedIcon from '@mui/icons-material/Style';



import DashboardService from "../../../../service/DashboardService/DashboardService";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import StateService from "../../../../service/AdminService/StateService";
import { encrypt } from "../../../global/util/EncryptDecrypt";
import EKYCModeService from "../../../../service/AdminService/EKYCModeService";
import IssuanceDashboard from "../../Util/IssuanceDashboard";
import { usePortalPeriods } from '../../Util/useDataPeriods';


const CCADashboard = () =>{

    const periods = usePortalPeriods();

    const [infoList, setInfoList] = useState({
        totalCA: 0,
        totalDSCIssued: 0,
        totalESP: 0,
        totaleSignIssued: 0

      });
    const [yearList, setYearList] = useState([]);
    const [monthList, setMonthList] = useState([]);
    const [stateList, setStateList] = useState([]);
    const [caList, setCaList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [ekycModes, setEkycModes] = useState([]);

    //filter
    const [selectedYear, setSelectedYear] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState([]);
    const [selectedState, setSelectedState] = useState([]);
    const [selectedCA, setSelectedCA] = useState([]);

    //graphs

    const [graphData, setGraphData] = useState({
      "years": [],
      "yearwise": [
          {
              "name": "DSC Issued",
              "data": []
          },
          {
              "name": "eSign Issued",
              "data": []
          }
      ],
      "months": [],
      "monthwise": [
          {
              "name": "DSC Issued",
              "data": []
          },
          {
              "name": "eSign Issued",
              "data": []
          }
      ],
      "states": [],
      "statewise": [
          {
              "name": "DSC Issued",
              "data": []
          },
          {
              "name": "eSign Issued",
              "data": []
          }
      ],
      "ca": [],
      "cawise": [
          {
              "name": "DSC Issued",
              "data": []
          },
          {
              "name": "eSign Issued",
              "data": []
          }
      ],
      "cayoflicensing": [],
      "espEkycModeApproved": []
  });


    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);
    const navigate = useNavigate();

    const getAllEKYCMode = async () => {

      try{
        const response = await EKYCModeService.getAllEKYCMode();
        setEkycModes(response.data);
      }catch(err){

      }
  };


    const getYearList = ()=>{
      
      const uyearlist = [];

        for (let i = new Date().getFullYear(); i >= 2020; i--) {
          uyearlist.push({label: i.toString(), value: i.toString()});
        }
        setYearList(uyearlist);
    }


    const getCAList = async () => {
    
            try{
                const response = await DashboardService.getAllActiveCA();
                const list = response?.data?.map((obj, index) => {
                  return{
                    label: obj.licenseName,
                    value: obj.userName
                  }
              }) || [];
                setCaList(list);
            }catch(err){
    
            }
        }
    


    const getMonthList = () => {

      const months = [
        {label: 'January', value: 'January'},
        {label: 'February', value: 'February'},
        {label: 'March', value: 'March'},
        {label: 'April', value: 'April'},
        {label: 'May', value: 'May'},
        {label: 'June', value: 'June'},
        {label: 'July', value: 'July'},
        {label: 'August', value: 'August'},
        {label: 'September', value: 'September'},
        {label: 'October', value: 'October'},
        {label: 'November', value: 'November'},
        {label: 'December', value: 'December'},
      ]
      setMonthList(months);
    }


  const getStateList = async() => {
        
    try {
      const states = await StateService.getAllStateList();
                    
      const filteredStates = states.data.filter(
        state => state.countryId.countryName === 'India' && state.status === 'Active'
      );

      const list = filteredStates?.map((obj, index) => {
        return{
          label: obj.stateName,
          value: encrypt(obj.stateId)
        }
      }) || [];

      setStateList(list);

      } catch (err) {
                                    
      }
        
     }


     const getInfoData = () => {
      setIsLoading(true);
      DashboardService.getCCADashboardDetails()
      .then((response)=>{

        setInfoList(response.data);
        setIsLoading(false);

      })
      .catch((err)=>{

      })
      .finally(()=>{
        setIsLoading(false);
      })

    }

    const getGraphDataEsignDSC = async () => {
      
      const obj = {
        selectedCA: btoa(decodeURIComponent(encodeURIComponent(selectedCA))),
        selectedMonth: btoa(decodeURIComponent(encodeURIComponent(selectedMonth))),
        selectedState: btoa(decodeURIComponent(encodeURIComponent(selectedState))),
        selectedYear: btoa(decodeURIComponent(encodeURIComponent(selectedYear)))
      };
    
      console.log("[CCADashboard] getGraphDataEsignDSC called with:", {
        selectedCA,
        selectedMonth,
        selectedState,
        selectedYear,
        encodedObj: obj
      });

      try{
          const response = await DashboardService.getGraphDataEsignDSC(obj);
          console.log("[CCADashboard] API response:", response.data);
          setGraphData(response.data);
        }
      catch(err){
        console.error("[CCADashboard] API error:", err);
      }
    };
    


    useEffect(()=>{
      getAllEKYCMode();
      getInfoData();
      getYearList();
      getMonthList();
      getCAList();
      getStateList();
    }, [])


    useEffect(()=>{
      if (selectedCA.length === 0 || selectedMonth.length === 0 || selectedState.length === 0 || selectedYear.length === 0) return;
      getGraphDataEsignDSC();
    },[selectedCA, selectedMonth, selectedState, selectedYear])


    useEffect(() => {
    const intervalId = setInterval(() => {
      getInfoData();
    }, 5000);
    return () => clearInterval(intervalId);
    }, []);
    
    
    const navigateToRegisteredCA = () => {
      navigate(`${rolePath}/ccadashboard/registeredca`);
    }
    const navigateToRegisteredESP = () => {
      navigate(`${rolePath}/ccadashboard/registeredesp`);
    }
    const navigateToDSCIssued = () => {
      navigate(`${rolePath}/ccadashboard/dscissued`);
    }
    const navigateToeSignIssued = () => {
      navigate(`${rolePath}/ccadashboard/esignissued`);
    }


    return (
        <IssuanceDashboard
            id="cca"
            cards={[
                { label: 'Registered CA', value: infoList?.totalCA || 0, since: periods.ca, icon: RegisteredUserIcon, bgColor: 'statcard.color1', chartColor: '#16804B', onClick: navigateToRegisteredCA },
                { label: 'Registered ESP', value: infoList?.totalESP || 0, since: periods.esp, icon: VerifiedUserIcon, bgColor: 'statcard.color2', chartColor: '#B65B15', onClick: navigateToRegisteredESP },
                { label: 'Total DSCs Issued', series: 'DSC Issued', value: infoList?.totalDSCIssued || 0, since: periods.dsc, icon: DSCIssuedIcon, bgColor: 'statcard.color3', chartColor: '#7C3AED', onClick: navigateToDSCIssued },
                { label: 'Total eSign Issued', series: 'eSign Issued', value: infoList?.totaleSignIssued || 0, since: periods.esign, icon: EsignIssuedIcon, bgColor: 'statcard.color4', chartColor: '#2563EB', onClick: navigateToeSignIssued },
            ]}
            filters={[
                { name: 'Year', items: yearList, onChange: setSelectedYear },
                { name: 'Month', items: monthList, onChange: setSelectedMonth },
                { name: 'State', items: stateList, onChange: setSelectedState },
                { name: 'CA', items: caList, onChange: setSelectedCA },
            ]}
            graphData={graphData}
            ekycModes={ekycModes}
        />
    );
};

export default CCADashboard;