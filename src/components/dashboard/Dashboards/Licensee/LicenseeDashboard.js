import { useState, useEffect} from "react";

//Mui Icons
import RegisteredUserIcon from '@mui/icons-material/AccountCircle';
import DSCIssuedIcon from '@mui/icons-material/CollectionsBookmark';
import EsignIssuedIcon from '@mui/icons-material/Style';



import DashboardService from "../../../../service/DashboardService/DashboardService";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import StateService from "../../../../service/AdminService/StateService";
import { encrypt } from "../../../global/util/EncryptDecrypt";
import LicenceTimeLeft from "./LicenceTimeLeft";
import LicenseIssuanceService from "../../../../service/LicenseIssuanceService/LicenseIssuanceService";
import EKYCModeService from "../../../../service/AdminService/EKYCModeService";
import IssuanceDashboard from "../../Util/IssuanceDashboard";
import { useLicenseePeriods } from '../../Util/useDataPeriods';


const LicenseeDashboard = () =>{

    const periods = useLicenseePeriods();

    const [infoList, setInfoList] = useState({
        totalASP: 0,
        totalDSCIssued: 0,
        totaleSignIssued: 0

      });
    const [yearList, setYearList] = useState([]);
    const [monthList, setMonthList] = useState([]);
    const [stateList, setStateList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [ekycModes, setEkycModes] = useState([]);

    //filter
    const [selectedYear, setSelectedYear] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState([]);
    const [selectedState, setSelectedState] = useState([]);


    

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
    const username = useSelector((state) => state.jwtAuthentication.username);
    const [licenseDates, setLicenseDates] = useState(null);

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
      DashboardService.getLicenseeDashboardDetails()
      .then((response)=>{

        setInfoList({
          totalASP: Number(response.data?.totalASP) || 0,
          totalDSCIssued: Number(response.data?.totalDSCIssued) || 0,
          totaleSignIssued: Number(response.data?.totaleSignIssued) || 0,
        });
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
        selectedCA: btoa(decodeURIComponent(encodeURIComponent(username))),
        selectedMonth: btoa(decodeURIComponent(encodeURIComponent(selectedMonth))),
        selectedState: btoa(decodeURIComponent(encodeURIComponent(selectedState))),
        selectedYear: btoa(decodeURIComponent(encodeURIComponent(selectedYear)))
      };
    
      console.log("[LicenseeDashboard] getGraphDataEsignDSC called with:", {
        username,
        selectedMonth,
        selectedState,
        selectedYear,
        encodedObj: obj
      });

      try{
          const response = await DashboardService.getGraphDataEsignDSC(obj);
          console.log("[LicenseeDashboard] API response:", response.data);
          setGraphData({
            years: Array.isArray(response.data?.years) ? response.data.years : [],
            yearwise: Array.isArray(response.data?.yearwise) ? response.data.yearwise : [],
            months: Array.isArray(response.data?.months) ? response.data.months : [],
            monthwise: Array.isArray(response.data?.monthwise) ? response.data.monthwise : [],
            states: Array.isArray(response.data?.states) ? response.data.states : [],
            statewise: Array.isArray(response.data?.statewise) ? response.data.statewise : [],
            ca: Array.isArray(response.data?.ca) ? response.data.ca : [],
            cawise: Array.isArray(response.data?.cawise) ? response.data.cawise : [],
            cayoflicensing: Array.isArray(response.data?.cayoflicensing) ? response.data.cayoflicensing : [],
            espEkycModeApproved: Array.isArray(response.data?.espEkycModeApproved) ? response.data.espEkycModeApproved : [],
          });
        }
      catch(err){
        console.error("[LicenseeDashboard] API error:", err);
      }
    };
    

    const navigateToASP = () => {
      navigate(`${rolePath}/licenseedashboard/lasplist`);
    }
  
    const navigateToDSCIssued = () => {
      navigate(`${rolePath}/licenseedashboard/ldscissued`);
    }

    const navigateToeSignIssued = () => {
      navigate(`${rolePath}/licenseedashboard/lesignissued`);
    }


    useEffect(()=>{
      getAllEKYCMode();
      getInfoData();
      getYearList();
      getMonthList();
      getStateList();

      LicenseIssuanceService.getLicenseDetails()
        .then((res) => {
          setLicenseDates({
            expiryDate: res.data?.expiryDate,
            issueDate: res.data?.issueDate,
          });
        })
        .catch(() => {
          setLicenseDates(null);
        });
    }, [])


    useEffect(()=>{
      if (selectedMonth.length === 0 || selectedState.length === 0 || selectedYear.length === 0) {
        // Nothing can match an empty filter, so the previous figures must not stay on screen.
        const emptied = (seriesList) => seriesList.map((series) => ({ ...series, data: [] }));
        setGraphData((previous) => ({
          ...previous,
          years: [],
          yearwise: emptied(previous.yearwise),
          monthwise: emptied(previous.monthwise),
          states: [],
          statewise: emptied(previous.statewise),
        }));
        return;
      }
      getGraphDataEsignDSC();
    },[selectedMonth, selectedState, selectedYear])
    

    return (
        <IssuanceDashboard
            id="licensee"
            banner={licenseDates && <LicenceTimeLeft expiryDate={licenseDates.expiryDate} issueDate={licenseDates.issueDate} />}
            cards={[
                { label: 'Total ASP', value: infoList?.totalASP || 0, since: periods.asp, icon: RegisteredUserIcon, bgColor: 'statcard.color1', chartColor: '#16804B', onClick: navigateToASP },
                { label: 'Total DSCs Issued', series: 'DSC Issued', value: infoList?.totalDSCIssued || 0, since: periods.dsc, icon: DSCIssuedIcon, bgColor: 'statcard.color3', chartColor: '#7C3AED', onClick: navigateToDSCIssued },
                { label: 'Total eSign Issued', series: 'eSign Issued', value: infoList?.totaleSignIssued || 0, since: periods.esign, icon: EsignIssuedIcon, bgColor: 'statcard.color4', chartColor: '#2563EB', onClick: navigateToeSignIssued },
            ]}
            filters={[
                { name: 'Year', items: yearList, onChange: setSelectedYear },
                { name: 'Month', items: monthList, onChange: setSelectedMonth },
                { name: 'State', items: stateList, onChange: setSelectedState },
            ]}
            graphData={graphData}
            ekycModes={ekycModes}
            showCAChart={false}
            licensingTitle="Year of Licensing"
            ekycTitle="Approval of eKYC modes"
            showESPNames={false}
        />
    );
};

export default LicenseeDashboard;