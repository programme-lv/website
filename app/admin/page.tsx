export const dynamic = 'force-dynamic'

import { isAdmin } from "@/lib/dal";
import { listTasks } from "@/lib/task/tasks";
import RestrictedPleaseLogin from "@/components/restricted-please-login";
import TaskAdminList from "./task-admin-list";
import SubmAdminList from "./subm-admin-list";
import TeacherAdminList from "./teacher-admin-list";
import Layout from "@/components/layout";
import { listSubmissionsServerSide } from "@/lib/subm/list-ss";
import { listTeachers } from "@/lib/class/server";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Admin",
};

export default async function AdminPage() {
    if (!(await isAdmin())) {
        return <RestrictedPleaseLogin />
    }

    const tasks = await listTasks();
    const submPage = await listSubmissionsServerSide(0, 10);
    const teachers = await listTeachers();

    return (
        <Layout active="admin">
            <div className="py-2">
                <h2 className="text-xl font-semibold mb-4">Iesūtījumu saraksts</h2>
                <SubmAdminList submPage={submPage} />
                <br/>
                <h2 className="text-xl font-semibold mb-4">Skolotāji</h2>
                <TeacherAdminList teachers={teachers.data ?? []} />
                <br/>
                <h2 className="text-xl font-semibold mb-4">Uzdevumu saraksts</h2>
                <TaskAdminList tasks={tasks} />
            </div>
        </Layout>
    );
}
