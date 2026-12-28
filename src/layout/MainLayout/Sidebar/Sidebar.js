import { useEffect, useState } from 'react';
import { Box, Collapse, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight, ExpandMore, Lens } from '@mui/icons-material';
import { drawerWidth, fixedShell } from '../Util/Constant';
import { formatMenuDisplayLabel } from '../Util/menuLabelUtils';
import { useDispatch } from 'react-redux';
import { clearCredentials } from '../../../store/Auth/Reducer';
import showAlert from '../../../components/global/common/MessageBox/AlertService';
import AuthService from '../../../service/AuthService/AuthService';
import { useSelector } from 'react-redux';
import SubMenuMasterService from '../../../service/AdminService/SubMenuMasterService';
import LoaderProgress from '../../../components/global/common/LoaderProgress';
import * as ReactIcons from '@mui/icons-material';

const Sidebar = ({ desktopOpen, mobileOpen, handleMobileClose }) => {
    const [expandMenu, setExpandMenu] = useState(null);
    const [menuItems, setMenuItems] = useState([]);
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const user = useSelector((state) => state.jwtAuthentication);
    const [isLoading, setIsLoading] = useState(false);


    const getSidebarMenu = (roleName) => {
            setIsLoading(true);
            
                SubMenuMasterService.getSidebarByRole(roleName)
                .then((response)=>{
                    setIsLoading(false);
                    // Anything but a list (an error page, an empty body) would crash the whole layout
                    setMenuItems(Array.isArray(response.data) ? response.data : []);
                })
                .catch ((err) =>{
                    setIsLoading(false);
                })
                
        };
    


    useEffect(()=>{
        if (user?.currentRole) {
            const roleName = user.currentRole.substring(5);
            getSidebarMenu(roleName);    
        }
    },[user.currentRole])


    const handleToggleSubMenu = (id) => {
        setExpandMenu((prevState) => (prevState === id ? null : id));
    };

    const handleNavigation = (path) => {

        handleMobileClose();

        if(path==="/logout"){
            logout(path);
        }
        else{
            navigate(path);
        }
    };

    const getChildPath = (child) => '/'+child.menuId.roleId.path+'/'+child.subMenuPath;

    // Match whole path segments, so /admin/audit does not also match /admin/auditacceptance.
    const isChildPathMatching = (child) => {
        const childPath = getChildPath(child);
        return location.pathname === childPath || location.pathname.startsWith(childPath + '/');
    }

    const isPathMatching = (itemPath, children) =>
        (!!itemPath && location.pathname === itemPath) || children.some(isChildPathMatching);

    // Keep the section that contains the current page open.
    useEffect(() => {
        const activeItem = menuItems.find((item) => item.children.some(isChildPathMatching));
        if (activeItem) {
            setExpandMenu(activeItem.menuId);
        }
    }, [menuItems, location.pathname]);

    const logout = () => {

        showAlert({
            messageTitle: 'Logout?',
            messageContent: 'Are you sure, you want to logout?',
            confirmText: 'Yes',
            closeText: 'No',
            onConfirm: () => {
                // The local session is cleared even if the server cannot be reached
                AuthService.logout().catch(() => {}).finally(() => {
                    dispatch(clearCredentials())
                    navigate("/login",{ replace: true });
                });
            }
        })
        
    }

    const DynamicIcon = ({ iconName }) => {
        const IconComponent = ReactIcons[iconName];
      
        if (IconComponent) {
          return <IconComponent />;
        } else {
          return <span>{""}</span>;
        }
      };


    const highlight = (theme) => alpha(theme.palette.sidebar.text, 0.12);
    // Current page: crimson marker on the left, as in the MeitY menu
    const activeBar = { boxShadow: 'inset 4px 0 0 #a11d33', backgroundColor: (theme) => alpha(theme.palette.sidebar.text, 0.16), fontWeight: 700 };

    const drawer = (
        <List component="nav" aria-label="Sections" sx={{ py: 1 }}>
            {menuItems.map((item) => {
                const hasChildren = item.children.length > 0;
                const expanded = hasChildren && expandMenu === item.menuId;
                const active = isPathMatching(item.path, item.children);

                return (
                    <Box key={item.menuId}>
                        <ListItem disablePadding>
                            <ListItemButton
                                onClick={() => (hasChildren ? handleToggleSubMenu(item.menuId) : handleNavigation(item.path))}
                                aria-expanded={hasChildren ? expanded : undefined}
                                sx={{
                                    minHeight: 42,
                                    px: 1.75,
                                    py: 0.75,
                                    ...(active && activeBar),
                                    '&:hover, &.Mui-focusVisible': { backgroundColor: highlight },
                                }}
                            >
                                <ListItemIcon sx={{ color: 'inherit', minWidth: 32, '& svg': { fontSize: '20px' } }}>
                                    <DynamicIcon iconName={item.menuIcon} />
                                </ListItemIcon>
                                <ListItemText disableTypography primary={formatMenuDisplayLabel(item.menuName)} sx={{ fontSize: '15px', fontWeight: active ? 700 : 500, lineHeight: 1.4, overflowWrap: 'anywhere' }} />
                                {hasChildren && (expanded ? <ExpandMore sx={{ fontSize: '20px' }} /> : <ChevronRight sx={{ fontSize: '20px' }} />)}
                            </ListItemButton>
                        </ListItem>
                        {hasChildren && (
                            <Collapse in={expanded} timeout="auto" unmountOnExit>
                                <List disablePadding sx={{ pl: 1.75, pr: 1.5, py: 0.75 }}>
                                    {item.children.map((child, index) => {
                                        const childActive = isChildPathMatching(child);
                                        return (
                                            <ListItem key={index} disablePadding sx={{ gap: 1.25, py: 0.25 }}>
                                                <Lens aria-hidden sx={{ fontSize: '6px', flexShrink: 0, color: '#f3c9cf' }} />
                                                <ListItemButton
                                                    aria-current={childActive ? 'page' : undefined}
                                                    onClick={() => handleNavigation(getChildPath(child))}
                                                    sx={{
                                                        minHeight: 32,
                                                        px: 1,
                                                        py: 0.5,
                                                        borderRadius: '4px',
                                                        ...(childActive && activeBar),
                                                        '&:hover, &.Mui-focusVisible': { backgroundColor: highlight },
                                                    }}
                                                >
                                                    <ListItemText
                                                        disableTypography
                                                        primary={formatMenuDisplayLabel(child.subMenuName)}
                                                        sx={{ my: 0.25, fontSize: '14px', lineHeight: 1.4, fontWeight: childActive ? 700 : 400, overflowWrap: 'anywhere' }}
                                                    />
                                                </ListItemButton>
                                            </ListItem>
                                        );
                                    })}
                                </List>
                            </Collapse>
                        )}
                    </Box>
                );
            })}
        </List>
    );

    const surface = { width: drawerWidth, backgroundColor: 'sidebar.main', color: 'sidebar.text', borderRight: '1px solid rgba(255,255,255,0.08)' };

    return (
        <>
            <LoaderProgress open={isLoading} />

            {/* Phones and tablets: overlay */}
            <Drawer
                open={mobileOpen}
                variant="temporary"
                onClose={handleMobileClose}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: 'block', md: 'none' },
                    '& .MuiDrawer-paper': { ...surface, maxWidth: '85vw', boxSizing: 'border-box' },
                }}
            >
                {drawer}
            </Drawer>

            {/* Desktop: column beside the page */}
            {desktopOpen && (
                <Box sx={{ ...surface, display: { xs: 'none', md: 'block' }, flexShrink: 0, [fixedShell]: { overflowY: 'auto' } }}>
                    {drawer}
                </Box>
            )}
        </>
    );
};

export default Sidebar;
