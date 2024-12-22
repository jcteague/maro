import type {
	NewResource,
	NewService,
	Resource,
	Service,
	ServiceWithResources,
} from '~/db/pg/index.js';

export interface ServiceRepository {
	getServicesWithResources(): Promise<ServiceWithResources[]>;
	getServices(): Promise<Service[]>;
	getService(id: string): Promise<Service | undefined>;
	createService(service: NewService): Promise<string>;
	updateService(service: Service): Promise<Service | undefined>;
	deleteService(id: string): Promise<void>;
}
export interface ResourceRepository {
	getResourcesForService(serviceId: string): Promise<Resource[]>;
	getResources(): Promise<Resource[]>;
	getResource(id: string): Promise<Resource | undefined>;
	createResource(resource: NewResource): Promise<string | undefined>;
	updateResource(resource: Resource): Promise<Resource | undefined>;
	deleteResource(id: string): Promise<void>;
}
