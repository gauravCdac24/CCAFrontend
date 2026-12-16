import { lazy } from "react";
import MinimalLayout from '../layout/MinimalLayout'
import { annualAuditGuide, auditGuide, becomingCAGuide, dscAspGuide, esignGuide, intentGuide } from '../components/global/pages/guides/guides'


const LoginPage = lazy(()=> import('../components/global/pages/Login'));
const EsignPage = lazy(()=> import('../components/global/pages/Esign'));
const ForgotPasswordPage = lazy(()=> import('../components/global/pages/forgotpwd/ForgotPassword'));
const IntentRegistration = lazy(()=> import('../components/global/pages/IntentRegistration'));
const RegisteredCAs = lazy(()=> import('../components/global/pages/RegisteredCAs'));
const GuidePage = lazy(()=> import('../components/global/pages/guides/GuidePage'))
const PageNotFound = lazy(()=> import('../components/global/pages/PageNotFound'))
const EsignResponsePage = lazy(()=> import('../components/global/pages/EsignResponse'))

const PublicRoutes = {
    path: '/',
    element: <MinimalLayout />,
    children: [
        {
            path: '',
            element: <LoginPage />
        },
        {
            path: 'login',
            element: <LoginPage />
        },
        {
            path: 'esign',
            element: <EsignPage />
        },
        {
            path: 'forgotpwd',
            element: <ForgotPasswordPage />
        },
        {
            path: 'esignresponse',
            element: <EsignResponsePage />
        },
        {
            path: 'intentregistration',
            element: <IntentRegistration />
        },
        {
            path: 'registeredcas',
            element: <RegisteredCAs />
        },
        {
            path: 'guides/intent-registration',
            element: <GuidePage guide={intentGuide} />
        },
        {
            path: 'guides/becoming-ca',
            element: <GuidePage guide={becomingCAGuide} />
        },
        {
            path: 'guides/esign-service-provider',
            element: <GuidePage guide={esignGuide} />
        },
        {
            path: 'guides/audit-agency',
            element: <GuidePage guide={auditGuide} />
        },
        {
            path: 'guides/annual-audit',
            element: <GuidePage guide={annualAuditGuide} />
        },
        {
            path: 'guides/dsc-esign-asp',
            element: <GuidePage guide={dscAspGuide} />
        },
        {
            path: '*',
            element: <PageNotFound />
        }
        

    ]
}

export default PublicRoutes;