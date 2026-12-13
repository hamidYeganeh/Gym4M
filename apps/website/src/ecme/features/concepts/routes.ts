import aiRoutes from './ai/routes'
import customersRoutes from './customers/routes'
import productsRoutes from './products/routes'
import projectsRoutes from './projects/routes'
import ordersRoutes from './orders/routes'
import accountsRoutes from './accounts/routes'
import helpCenterRoutes from './help-center/routes'
import calendarRoutes from './calendar/routes'
import filesRoutes from './files/routes'
import mailRoutes from './mail/routes'
import chatRoutes from './chat/routes'

export default [
    ...aiRoutes,
    ...customersRoutes,
    ...productsRoutes,
    ...projectsRoutes,
    ...ordersRoutes,
    ...accountsRoutes,
    ...helpCenterRoutes,
    ...calendarRoutes,
    ...filesRoutes,
    ...mailRoutes,
    ...chatRoutes,
]
