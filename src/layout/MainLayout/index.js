import { Box } from "@mui/material";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { Outlet, useLocation } from "react-router-dom";
import { Suspense, useState } from "react";
import SubHeader from "../../components/global/common/SubHeader";
import AccessibilityUser from "../../components/global/common/AccessibilityUser";
import UtilityBar from "../../components/global/common/UtilityBar";
import BrandHeader from "../../components/global/common/BrandHeader";
import LoaderProgress from "../../components/global/common/LoaderProgress";
import Footer from "../../components/global/common/Footer";
import usePageTracker from "./usePageTracker";
import { PageActionsContext } from "./PageActions";
import { TableHeaderSlotContext } from './TableHeaderSlot';
import { fixedShell, stretchTable } from "./Util/Constant";

const MainLayout = () => {
    // Desktop sidebar can be collapsed; below `md` it is an overlay that starts closed.
    const [desktopOpen, setDesktopOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [actionsSlot, setActionsSlot] = useState(null);
    const [tableSlot, setTableSlot] = useState(null);
    const tracker = usePageTracker();
    // A dashboard is the home page itself: its breadcrumb would only say "Home".
    const isDashboard = /\/[a-z]*dashboard\/?$/i.test(useLocation().pathname);

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', [fixedShell]: { height: '100vh' } }}>
            <UtilityBar>
                <AccessibilityUser />
            </UtilityBar>
            <BrandHeader showTitle />

            <Box sx={{ display: 'flex', flex: '1 1 auto', minWidth: 0, [fixedShell]: { minHeight: 0 } }}>
                <Sidebar
                    desktopOpen={desktopOpen}
                    mobileOpen={mobileOpen}
                    handleMobileClose={() => setMobileOpen(false)}
                />

                <Box sx={{ display: 'flex', flexDirection: 'column', flex: '1 1 0', minWidth: 0 }}>
                    <Header
                        title={tracker?.heading}
                        sidebarOpen={desktopOpen}
                        toggleDesktop={() => setDesktopOpen((value) => !value)}
                        openMobile={() => setMobileOpen(true)}
                    />
                    <Box
                        component="main"
                        id="main-content"
                        tabIndex={-1}
                        sx={{
                            flex: '1 1 auto',
                            minWidth: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            p: { xs: 1.5, sm: 2, lg: 2.5 },
                            outline: 'none',
                            backgroundColor: 'bodycolor.main',
                            color: 'bodycolor.text',
                            ...stretchTable,
                            [fixedShell]: { overflowY: 'auto', minHeight: 0 },
                        }}
                    >
                        {!isDashboard && <SubHeader tracker={tracker} actionsRef={setActionsSlot} tableSlot={tableSlot} />}
                        <PageActionsContext.Provider value={actionsSlot}>
                            <TableHeaderSlotContext.Provider value={setTableSlot}>
                                {/* Only the page waits for its code: hiding the sidebar mid-animation crashes its Collapse */}
                                <Suspense fallback={<LoaderProgress open />}>
                                    <Outlet />
                                </Suspense>
                            </TableHeaderSlotContext.Provider>
                        </PageActionsContext.Provider>
                        {/* Footer sits at the end of the scrolling content, not pinned under the screen */}
                        <Box sx={{ mx: { xs: -1.5, sm: -2, lg: -2.5 }, mb: { xs: -1.5, sm: -2, lg: -2.5 }, mt: 'auto', pt: 4 }}>
                            <Footer compact />
                        </Box>
                    </Box>
                </Box>
            </Box>

        </Box>
    );
};

export default MainLayout;
