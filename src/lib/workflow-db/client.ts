import mysql, {
  type FieldPacket,
  type ExecuteValues,
  type Pool,
  type PoolConnection,
  type QueryResult,
  type ResultSetHeader,
  type RowDataPacket,
} from "mysql2/promise";
import { requireWorkflowDbConfig, type WorkflowDbConfig } from "@/lib/workflow-db/config";

let pool: Pool | null = null;

export type WorkflowDbExecutor = {
  execute<T extends QueryResult>(sql: string, values?: ExecuteValues): Promise<[T, FieldPacket[]]>;
};

export function createWorkflowDbPool(config: WorkflowDbConfig = requireWorkflowDbConfig()) {
  return mysql.createPool({
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    waitForConnections: true,
    connectionLimit: 8,
    supportBigNumbers: true,
    dateStrings: true,
  });
}

export function getWorkflowDbPool() {
  pool ??= createWorkflowDbPool();
  return pool;
}

export async function closeWorkflowDbPool() {
  if (!pool) {
    return;
  }

  const currentPool = pool;
  pool = null;
  await currentPool.end();
}

export async function workflowRows<T extends RowDataPacket>(
  sql: string,
  values: ExecuteValues = [],
  executor: WorkflowDbExecutor = getWorkflowDbPool(),
): Promise<T[]> {
  const [rows] = await executor.execute<T[]>(sql, values);
  return rows;
}

export async function workflowExecute(
  sql: string,
  values: ExecuteValues = [],
  executor: WorkflowDbExecutor = getWorkflowDbPool(),
): Promise<ResultSetHeader> {
  const [result] = await executor.execute<ResultSetHeader>(sql, values);
  return result;
}

export async function withWorkflowTransaction<T>(work: (connection: PoolConnection) => Promise<T>): Promise<T> {
  const connection = await getWorkflowDbPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
