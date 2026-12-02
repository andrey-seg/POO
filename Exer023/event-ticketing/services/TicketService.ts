import { IApiResponse } from "../interfaces/IApiResponse";
import { TicketRepository } from "../repositories/TicketRepository";
import { Ticket } from "../models/Ticket";
import { EventStatus } from "../enums/EventStatus";
import { TicketType } from "../enums/TicketType";
import { CustumerRepository } from "../repositories/CustomerRepository";
import { EventRepository } from "../repositories/EventRepository";
import { Customer } from "../models/Customer";

export class TicketService{

    private constructor(private __ticketRepository: TicketRepository, private __custumerRepository: CustumerRepository, private __EventRepository: EventRepository){};

    async purchaseTicket(eventId: string, custumerId: string, type: TicketType): Promise<IApiResponse<Ticket>>{

        try{

            const findEventByID = await this.__EventRepository.findById(eventId);
            const findCustumerByID = await this.__custumerRepository.findById(custumerId);
            
            if(!findEventByID || !findCustumerByID){
                return{ success: false , error: `Cannot find event or custumer` };
            }

            if(type === TicketType.STUDENT && !findCustumerByID.getIsStudent()){
                return{ success: false, error: `Only students can buy student tyckets.` };
            }

            findEventByID.reservedSeats(1);

            const ticket = await new Ticket(findEventByID, findCustumerByID, type);

            await this.__EventRepository.save(findEventByID);

            const saved = await this.__ticketRepository.save(ticket)

            return{ success: true, data: saved };
        }catch(error){
            return{ success: false, error: (error as Error).message };
        }
    }

    async payTicket(ticketID: string): Promise<IApiResponse<Ticket>>{

        try{

            const findTicketByID = await this.__ticketRepository.findById(ticketID);

            if(!findTicketByID){
                return { success: false, error: `Cannot find ticket` };
            }

            findTicketByID.pay();
            const saved = await this.__ticketRepository.save(findTicketByID);

            return{ success: true, data: saved };
        }catch(error){
            return{ success: false, error: (error as Error).message };
        }
    }

    async cancelTicket(ticketID: string): Promise<IApiResponse<Ticket>>{

        try{

            const findTicketByID = await this.__ticketRepository.findById(ticketID);

            if(!findTicketByID){
                return { success: false, error: `Cannot find ticket by id` };
            }

            findTicketByID?.cancel();
            const event = findTicketByID.getEvent();
            event.releseSeats(1);

            await this.__EventRepository.save(event);
            const saved = await this.__ticketRepository.save(findTicketByID);

            return{ success: true, data: saved };
        }catch(error){
            return{ success: false, error: (error as Error).message };
        }
    }

    async useTicket(ticketID: string): Promise<IApiResponse<Ticket>>{

        try{

            const findTicketByID = await this.__ticketRepository.findById(ticketID);

            if(!findTicketByID){
                return { success: true, error: `Cannot find ticket id` };
            }

            findTicketByID.use();
            return{ success: true, data: findTicketByID };
        }catch(error){
            return{ success: false, error: (error as Error).message };
        }
    }

    async getCustumer(custumerId: string): Promise<IApiResponse<Customer>>{

        try{

            const findCustumerByID = await this.__custumerRepository.findById(custumerId);

            if(!findCustumerByID){
                return{ success: false, error: `Cannot find custumer by id` };
            }

            return{ success: true, data: findCustumerByID };
        }catch(error){
            return{ success: false, error: (error as Error).message };
        }
    }
}