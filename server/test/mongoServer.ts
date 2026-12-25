import {MongoMemoryServer} from 'mongodb-memory-server-core';

/** A real MongoDB for a test (downloaded once, about 80 MB). On a busy machine it needs more than the usual 10 s to start. */
export const mongoServer=():Promise<MongoMemoryServer>=>MongoMemoryServer.create({binary:{version:'7.0.14'},instance:{launchTimeout:60_000}});
