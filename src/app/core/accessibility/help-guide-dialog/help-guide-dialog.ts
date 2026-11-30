import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, computed, signal } from '@angular/core';
import { ModalA11yDirective } from '../../../shared/ui/modal-a11y.directive';

interface GuideStep {
  title: string;
  description: string;
  details: string[];
}

@Component({
  selector: 'app-help-guide-dialog',
  standalone: true,
  imports: [CommonModule, ModalA11yDirective],
  templateUrl: './help-guide-dialog.html',
  styleUrl: './help-guide-dialog.scss',
})
export class HelpGuideDialog {
  @Output() readonly closed = new EventEmitter<void>();
  protected readonly stepIndex = signal(0);
  protected readonly steps: GuideStep[] = [
    { title: 'Navegação lateral', description: 'Use o menu à esquerda para acessar as áreas do Gestão Vital.', details: ['Abra ou recolha Cadastros, Estoque e Consumo pelas setas.', 'Dashboard mostra um resumo; as outras páginas trazem listas e operações.'] },
    { title: 'Busca e período', description: 'A barra superior ajuda a localizar informações e o seletor de período ajusta os dados do painel.', details: ['Digite na busca para filtrar os registros da tela atual.', 'No Dashboard e em Consumo e previsões, escolha o intervalo que deseja analisar.'] },
    { title: 'Indicadores e alertas', description: 'Os cartões e gráficos resumem a situação atual da farmácia.', details: ['Acompanhe itens críticos, estoque baixo e lotes próximos do vencimento.', 'Use os links de cada painel para abrir a lista relacionada e consultar os detalhes.'] },
    { title: 'Medicamentos e movimentações', description: 'Cadastre medicamentos e registre entradas ou saídas para manter o estoque atualizado.', details: ['Use “Novo medicamento” para iniciar um cadastro.', 'Em Estoque ou Movimentações, registre entradas e saídas. Os formulários indicam os campos obrigatórios.'] },
    { title: 'Relatórios e acessos', description: 'Consulte os registros, refine resultados e encontre as opções de gestão da equipe.', details: ['Relatórios permite filtrar, paginar e exportar informações disponíveis.', 'Pessoas e acessos reúne os usuários e seus perfis de acesso.'] },
    { title: 'Acessibilidade', description: 'O botão de acessibilidade no topo permite adaptar a interface às suas necessidades.', details: ['Ajuste fonte, contraste e modo claro ou escuro.', 'Ative redução de animações, destaque de links ou leitura em voz alta. As preferências ficam salvas neste navegador.'] },
  ];
  protected readonly currentStep = computed(() => this.steps[this.stepIndex()]);

  protected previous(): void { this.stepIndex.update((index) => Math.max(0, index - 1)); }
  protected next(): void {
    if (this.stepIndex() === this.steps.length - 1) this.closed.emit();
    else this.stepIndex.update((index) => index + 1);
  }
}
