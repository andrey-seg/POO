import { IApiResponse } from "../interfaces/IApiResponse";
import { TicketRepository } from "../repositories/TicketRepository";
import { EventRepository } from "../repositories/EventRepository";
import { CustomerRepository } from "../repositories/CustomerRepository";
import { Ticket } from "../models/Ticket";
import { TicketType } from "../enums/TicketType";

export class TicketService {

    constructor(
        private __ticketRepository: TicketRepository,
        private __eventRepository: EventRepository,
        private __customerRepository: CustomerRepository
    ) {}

    async purchaseTicket(eventId: string, customerId: string, type: TicketType): Promise<IApiResponse<Ticket>> {
        try {
            const event = await this.__eventRepository.findById(eventId);
            const customer = await this.__customerRepository.findById(customerId);

            if (!event || !customer) {
                return { success: false, error: "Cannot find event or customer." };
            }

            if (type === TicketType.STUDENT && !customer.getIsStudent()) {
                return { success: false, error: "Only students can buy student tickets." };
            }

            event.reserveSeats(1);

            const ticket = new Ticket(event, customer, type);

            await this.__eventRepository.save(event);
            const saved = await this.__ticketRepository.save(ticket);

            return { success: true, data: saved };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    }

    async payTicket(ticketId: string): Promise<IApiResponse<Ticket>> {
        try {
            const ticket = await this.__ticketRepository.findById(ticketId);

            if (!ticket) {
                return { success: false, error: "Cannot find ticket." };
            }

            ticket.pay();
            const saved = await this.__ticketRepository.save(ticket);

            return { success: true, data: saved };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    }

    async cancelTicket(ticketId: string): Promise<IApiResponse<Ticket>> {
        try {
            const ticket = await this.__ticketRepository.findById(ticketId);

            if (!ticket) {
                return { success: false, error: "Cannot find ticket." };
            }

            ticket.cancel();                    // valida primeiro
            const event = ticket.getEvent();
            event.releaseSeats(1);              // só devolve a vaga se o cancel passou

            await this.__eventRepository.save(event);
            const saved = await this.__ticketRepository.save(ticket);

            return { success: true, data: saved };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    }

    async useTicket(ticketId: string): Promise<IApiResponse<Ticket>> {
        try {
            const ticket = await this.__ticketRepository.findById(ticketId);

            if (!ticket) {
                return { success: false, error: "Cannot find ticket." };
            }

            ticket.use();
            const saved = await this.__ticketRepository.save(ticket);

            return { success: true, data: saved };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    }

    async getCustomerTickets(customerId: string): Promise<IApiResponse<Ticket[]>> {
        try {
            const tickets = await this.__ticketRepository.findByCustomer(customerId);

            return { success: true, data: tickets };
        } catch (error) {
            return { success: false, error: (error as Error).message };
        }
    }
}